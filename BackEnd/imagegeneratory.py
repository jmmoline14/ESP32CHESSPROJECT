import serial

ser = serial.Serial('COM25', 115200)
ser.rts = False
ser.dtr = False



buffer = bytearray()
capturing = False
while True:
    data = ser.read(1)
    #print(data)
    if(data):
        buffer += data;
        if(data == b'\xFF'):
            data1 = ser.read(1)
            if(data1):
                buffer += data1
                if(data1 == b'\xD8'):
                    buffer = bytearray(b'\xff\xd8')
                    capturing = True
                elif(data1 == b'\xD9'):
                    if(capturing):
                        with open('capture.jpg', 'wb') as f:
                            f.write(buffer)
                        print("Image Generated")
                    capturing = False
                    buffer = bytearray()


    