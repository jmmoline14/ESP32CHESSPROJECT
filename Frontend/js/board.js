// board and chess instances, kept in scope so they can be updated
let board = null
let chess = null

// spin up stockfish as a web worker once — reuse it across position updates
const stockfish = new Worker(
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'
)

// handle all messages coming back from stockfish
stockfish.onmessage = (e) => {
  const msg = e.data

  // score cp = centipawn evaluation, divide by 100 to get pawn units
  if (msg.startsWith('info depth')) {
    const match = msg.match(/score cp (-?\d+)/)
    if (match) {
      const score = parseInt(match[1]) / 100
      document.getElementById('eval-score').innerText =
        `Eval: ${score > 0 ? '+' : ''}${score}`
    }
  }

  // bestmove is the last message stockfish sends when it finishes
  if (msg.startsWith('bestmove')) {
    const best = msg.split(' ')[1]
    document.getElementById('best-move').innerText = `Best Move: ${best}`
  }
}

// fetch FEN from backend, update board and trigger analysis
async function loadPosition() {
  try {
    const res = await fetch('/api/position')
    const { fen } = await res.json()

    if (board === null) {
      // first load — initialize the board
      board = Chessboard('board', {
        position: fen,
        draggable: false,
        pieceTheme:
          'https://unpkg.com/@chrisoakman/chessboardjs@1.0.0/img/chesspieces/wikipedia/{piece}.png'
      })
    } else {
      // subsequent updates — just swap the position
      board.position(fen)
    }

    // load into chess.js for move validation if you need it later
    chess = new Chess(fen)

    // stop any ongoing analysis before starting fresh
    stockfish.postMessage('stop')
    stockfish.postMessage(`position fen ${fen}`)
    stockfish.postMessage('go depth 15')

  } catch (err) {
    console.error('Failed to load position:', err)
  }
}

// poll backend every 5 seconds for a new position
setInterval(loadPosition, 5000)

// run immediately on page load
loadPosition()