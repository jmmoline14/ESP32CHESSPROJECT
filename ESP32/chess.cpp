#include <esp32cam.h>
esp32cam::Resolution initialResolution;

void setup() {
  // put your setup code here, to run once:
  Serial.begin(115200);
  Serial.println();
  esp32cam::setLogger(Serial);
  delay(1000);


  initialResolution = esp32cam::Resolution::find(1024, 768);

  esp32cam::Config cfg;
  cfg.setPins(esp32cam::pins::AiThinker);
  cfg.setResolution(initialResolution);
  cfg.setJpeg(80);

  esp32cam::Camera.begin(cfg);


}

void loop() {
  // put your main code here, to run repeatedly:
  auto frame = esp32cam::Camera.capture();
  if(frame){
    Serial.write(frame->data(), frame->size());
  }
  delay(10000);
}
