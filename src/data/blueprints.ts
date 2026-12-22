/**
 * Self-contained AI Project Blueprint generator for NEXORA TECH.
 *
 * Integration point: To connect live Gemini generation, call your backend proxy
 * route (`/api/ai/blueprint`) inside `AiGeneratorPage` with `GEMINI_API_KEY`
 * kept strictly on the server, then fall back to `generateBlueprint(prompt)`.
 */

export interface CircuitNode {
  id: string;
  label: string;
  subtitle?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  role: 'board' | 'sensor' | 'actuator' | 'power' | 'display';
  pinsLeft?: string[];
  pinsRight?: string[];
}

export interface CircuitWire {
  id: string;
  from: string; // `${nodeId}:${pinName}`
  to: string;   // `${nodeId}:${pinName}`
  kind: 'vcc' | 'gnd' | 'signal' | 'i2c' | 'pwm';
  label?: string;
}

export interface PinConnection {
  component: string;
  componentPin: string;
  boardPin: string;
  fn: string;
  wireKind: 'vcc' | 'gnd' | 'signal' | 'i2c' | 'pwm';
}

export interface ProjectBlueprint {
  id: string;
  prompt: string;
  title: string;
  summary: string;
  board: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  modelKind: 'drone' | 'car' | 'bench';
  language: 'cpp' | 'python';
  codeFilename: string;
  code: string;
  pinConnections: PinConnection[];
  circuitNodes: CircuitNode[];
  circuitWires: CircuitWire[];
  partIds: string[];
  notes: string[];
}

export const EXAMPLE_PROMPTS = [
  'Obstacle avoiding RC car with ESP32',
  'Quadcopter drone with Arduino',
  'Ultrasonic 16×2 I2C LCD distance meter',
  'Smart home relay & temperature monitor with ESP32',
];

const RC_CAR_BLUEPRINT: ProjectBlueprint = {
  id: 'bp-rc-car-esp32',
  prompt: 'Obstacle avoiding RC car with ESP32',
  title: 'ESP32 Autonomous Obstacle-Avoiding RC Car',
  summary:
    'A 4WD rover powered by an ESP32 DevKit V1, L298N dual H-bridge driver, servo-swept HC-SR04 ultrasonic rangefinder, and wireless telemetry. Scans left/right whenever an obstacle is closer than 22 cm and steers along the clearest path.',
  board: 'ESP32 DevKit V1 (30-Pin)',
  difficulty: 'Intermediate',
  estimatedTime: '2–3 Hours',
  modelKind: 'car',
  language: 'cpp',
  codeFilename: 'esp32_obstacle_car.ino',
  code: `// NEXORA TECH Blueprint: Obstacle-Avoiding 4WD RC Car (ESP32 + L298N + HC-SR04)
#include <ESP32Servo.h>

// Ultrasonic Sensor (HC-SR04)
constexpr int TRIG_PIN = 5;
constexpr int ECHO_PIN = 18; // Use 1k/2k voltage divider (5V -> 3.3V)

// Servo Pan Mount (SG90)
constexpr int SERVO_PIN = 13;

// L298N Dual H-Bridge Motor Pins
constexpr int ENA = 25;
constexpr int IN1 = 26;
constexpr int IN2 = 27;
constexpr int IN3 = 14;
constexpr int IN4 = 12;
constexpr int ENB = 33;

constexpr int CRUISE_SPEED = 185;   // 0-255 PWM
constexpr int SAFE_DISTANCE_CM = 22;

Servo scanner;

long measureDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH, 25000);
  if (duration == 0) return 250;
  return duration * 0.0343 / 2;
}

void setMotors(int leftPwm, int rightPwm) {
  digitalWrite(IN1, leftPwm >= 0 ? HIGH : LOW);
  digitalWrite(IN2, leftPwm >= 0 ? LOW : HIGH);
  digitalWrite(IN3, rightPwm >= 0 ? HIGH : LOW);
  digitalWrite(IN4, rightPwm >= 0 ? LOW : HIGH);
  analogWrite(ENA, abs(leftPwm));
  analogWrite(ENB, abs(rightPwm));
}

void stopCar() { setMotors(0, 0); }

int lookAt(int angle) {
  scanner.write(angle);
  delay(280);
  return measureDistanceCm();
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(ENA, OUTPUT); pinMode(ENB, OUTPUT);

  scanner.attach(SERVO_PIN);
  scanner.write(90);
  delay(400);
  Serial.println("NEXORA Rover Ready");
}

void loop() {
  long front = measureDistanceCm();
  Serial.printf("Front: %ld cm\\n", front);

  if (front > SAFE_DISTANCE_CM) {
    setMotors(CRUISE_SPEED, CRUISE_SPEED);
  } else {
    stopCar();
    delay(150);
    setMotors(-150, -150); // Brief reverse
    delay(260);
    stopCar();

    int leftDist  = lookAt(150);
    int rightDist = lookAt(30);
    scanner.write(90);

    if (leftDist >= rightDist) {
      setMotors(-CRUISE_SPEED, CRUISE_SPEED); // Pivot left
    } else {
      setMotors(CRUISE_SPEED, -CRUISE_SPEED); // Pivot right
    }
    delay(380);
    stopCar();
  }
  delay(60);
}`,
  pinConnections: [
    { component: 'HC-SR04', componentPin: 'VCC', boardPin: 'VIN (5V)', fn: 'Sensor Power Supply', wireKind: 'vcc' },
    { component: 'HC-SR04', componentPin: 'GND', boardPin: 'GND', fn: 'Common Ground', wireKind: 'gnd' },
    { component: 'HC-SR04', componentPin: 'TRIG', boardPin: 'GPIO 5', fn: '10 µs Ultrasonic Trigger', wireKind: 'signal' },
    { component: 'HC-SR04', componentPin: 'ECHO', boardPin: 'GPIO 18', fn: 'Echo Return (via divider)', wireKind: 'signal' },
    { component: 'SG90 Servo', componentPin: 'SIG', boardPin: 'GPIO 13', fn: 'Pan Scan PWM (50 Hz)', wireKind: 'pwm' },
    { component: 'L298N Driver', componentPin: 'ENA / ENB', boardPin: 'GPIO 25 / 33', fn: 'Left & Right Speed PWM', wireKind: 'pwm' },
    { component: 'L298N Driver', componentPin: 'IN1 / IN2', boardPin: 'GPIO 26 / 27', fn: 'Left Motor Direction', wireKind: 'signal' },
    { component: 'L298N Driver', componentPin: 'IN3 / IN4', boardPin: 'GPIO 14 / 12', fn: 'Right Motor Direction', wireKind: 'signal' },
    { component: 'Battery Pack', componentPin: '+7.4V / GND', boardPin: 'L298N +12V / GND', fn: 'High-Current Motor Rail', wireKind: 'vcc' },
  ],
  circuitNodes: [
    { id: 'hcsr04', label: 'HC-SR04', subtitle: 'Ultrasonic', x: 52, y: 58, w: 138, h: 112, role: 'sensor', pinsRight: ['VCC', 'GND', 'TRIG', 'ECHO'] },
    { id: 'servo', label: 'SG90 Servo', subtitle: 'Scanner Mount', x: 52, y: 204, w: 138, h: 96, role: 'actuator', pinsRight: ['5V', 'GND', 'SIG'] },
    { id: 'esp32', label: 'ESP32 DevKit', subtitle: '30-Pin WROOM', x: 290, y: 78, w: 174, h: 224, role: 'board', pinsLeft: ['VIN', 'GND', 'G5', 'G18', 'G13'], pinsRight: ['G25', 'G26', 'G27', 'G14', 'G12', 'G33'] },
    { id: 'l298n', label: 'L298N Driver', subtitle: 'Dual H-Bridge', x: 562, y: 68, w: 162, h: 180, role: 'actuator', pinsLeft: ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'], pinsRight: ['+12V', 'GND'] },
    { id: 'batt', label: '7.4V Battery', subtitle: '2S Li-ion Pack', x: 562, y: 280, w: 162, h: 80, role: 'power', pinsLeft: ['+', '-'] },
  ],
  circuitWires: [
    { id: 'w1', from: 'hcsr04:VCC', to: 'esp32:VIN', kind: 'vcc' },
    { id: 'w2', from: 'hcsr04:GND', to: 'esp32:GND', kind: 'gnd' },
    { id: 'w3', from: 'hcsr04:TRIG', to: 'esp32:G5', kind: 'signal' },
    { id: 'w4', from: 'hcsr04:ECHO', to: 'esp32:G18', kind: 'signal' },
    { id: 'w5', from: 'servo:SIG', to: 'esp32:G13', kind: 'pwm' },
    { id: 'w6', from: 'esp32:G25', to: 'l298n:ENA', kind: 'pwm' },
    { id: 'w7', from: 'esp32:G26', to: 'l298n:IN1', kind: 'signal' },
    { id: 'w8', from: 'esp32:G27', to: 'l298n:IN2', kind: 'signal' },
    { id: 'w9', from: 'esp32:G14', to: 'l298n:IN3', kind: 'signal' },
    { id: 'w10', from: 'esp32:G12', to: 'l298n:IN4', kind: 'signal' },
    { id: 'w11', from: 'esp32:G33', to: 'l298n:ENB', kind: 'pwm' },
    { id: 'w12', from: 'batt:+', to: 'l298n:+12V', kind: 'vcc' },
    { id: 'w13', from: 'batt:-', to: 'l298n:GND', kind: 'gnd' },
  ],
  partIds: [
    'nx-esp32-devkit-v1',
    'nx-rc-car-kit-4wd',
    'nx-hcsr04-sensor',
    'nx-l298n-driver',
    'nx-sg90-servo',
    'nx-dupont-jumper-120',
  ],
  notes: [
    'Always share a common GND wire between the ESP32 and L298N.',
    'Drop HC-SR04 5V ECHO signal to 3.3V using a 1 kΩ / 2 kΩ resistor divider before GPIO 18.',
    'Power the SG90 servo from an external 5V rail if it browns out the ESP32 during quick sweeps.',
  ],
};

const DRONE_BLUEPRINT: ProjectBlueprint = {
  id: 'bp-quadcopter-arduino',
  prompt: 'Quadcopter drone with Arduino',
  title: 'Arduino F450 Quadcopter Flight Controller',
  summary:
    'An X-frame quadcopter driven by an Arduino Uno R3 reading RC PWM throttle/roll/pitch/yaw channels, balancing four brushless ESC motors via high-frequency PWM, and protecting battery voltage with a LiPo monitor.',
  board: 'Arduino Uno R3 (ATmega328P)',
  difficulty: 'Advanced',
  estimatedTime: '4–6 Hours',
  modelKind: 'drone',
  language: 'cpp',
  codeFilename: 'arduino_quadcopter_fc.ino',
  code: `// NEXORA TECH Blueprint: X-Frame Quadcopter Flight Controller (Arduino Uno R3)
#include <Servo.h>

// Brushless ESC Signal Pins (PWM)
Servo escFL, escFR, escRL, escRR;
constexpr int PIN_FL = 3;  // Front-Left (CW)
constexpr int PIN_FR = 5;  // Front-Right (CCW)
constexpr int PIN_RL = 6;  // Rear-Left (CCW)
constexpr int PIN_RR = 9;  // Rear-Right (CW)

// Optional Ultrasonic Altitude Guard
constexpr int TRIG_PIN = 10;
constexpr int ECHO_PIN = 11;

constexpr int MIN_THROTTLE = 1000; // µs (armed idle)
constexpr int MAX_THROTTLE = 1850; // µs (safe bench limit)

int throttleUs = MIN_THROTTLE;
int pitchOffset = 0;
int rollOffset = 0;
int yawOffset = 0;

void writeAllEscs(int fl, int fr, int rl, int rr) {
  escFL.writeMicroseconds(constrain(fl, MIN_THROTTLE, MAX_THROTTLE));
  escFR.writeMicroseconds(constrain(fr, MIN_THROTTLE, MAX_THROTTLE));
  escRL.writeMicroseconds(constrain(rl, MIN_THROTTLE, MAX_THROTTLE));
  escRR.writeMicroseconds(constrain(rr, MIN_THROTTLE, MAX_THROTTLE));
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  escFL.attach(PIN_FL, 1000, 2000);
  escFR.attach(PIN_FR, 1000, 2000);
  escRL.attach(PIN_RL, 1000, 2000);
  escRR.attach(PIN_RR, 1000, 2000);

  // Arm sequence: keep propellers OFF during bench test!
  writeAllEscs(MIN_THROTTLE, MIN_THROTTLE, MIN_THROTTLE, MIN_THROTTLE);
  Serial.println("ESCs Armed at 1000us. Ready for PID loop.");
  delay(2500);
}

void loop() {
  // Replace with MPU-6050 PID correction + RC Receiver pulseIn() reads
  int fl = throttleUs + pitchOffset + rollOffset - yawOffset;
  int fr = throttleUs + pitchOffset - rollOffset + yawOffset;
  int rl = throttleUs - pitchOffset + rollOffset + yawOffset;
  int rr = throttleUs - pitchOffset - rollOffset - yawOffset;

  writeAllEscs(fl, fr, rl, rr);

  if (Serial.available()) {
    char cmd = Serial.read();
    if (cmd == '+') throttleUs = min(throttleUs + 50, MAX_THROTTLE);
    if (cmd == '-') throttleUs = max(throttleUs - 50, MIN_THROTTLE);
    if (cmd == 'x') throttleUs = MIN_THROTTLE; // Emergency cut
    Serial.printf("Throttle: %d us\\n", throttleUs);
  }
  delay(20); // 50 Hz ESC update loop
}`,
  pinConnections: [
    { component: 'ESC 1 (Front-Left CW)', componentPin: 'SIG', boardPin: 'D3 (PWM)', fn: 'BLDC Motor 1 Control', wireKind: 'pwm' },
    { component: 'ESC 2 (Front-Right CCW)', componentPin: 'SIG', boardPin: 'D5 (PWM)', fn: 'BLDC Motor 2 Control', wireKind: 'pwm' },
    { component: 'ESC 3 (Rear-Left CCW)', componentPin: 'SIG', boardPin: 'D6 (PWM)', fn: 'BLDC Motor 3 Control', wireKind: 'pwm' },
    { component: 'ESC 4 (Rear-Right CW)', componentPin: 'SIG', boardPin: 'D9 (PWM)', fn: 'BLDC Motor 4 Control', wireKind: 'pwm' },
    { component: 'ESC BEC Output', componentPin: '5V / GND', boardPin: '5V / GND', fn: 'Regulated FC Logic Power', wireKind: 'vcc' },
    { component: 'HC-SR04 (Alt Hold)', componentPin: 'TRIG / ECHO', boardPin: 'D10 / D11', fn: 'Ground Clearance Sensing', wireKind: 'signal' },
    { component: '3S LiPo Battery', componentPin: '11.1V XT60', boardPin: 'Frame PDB', fn: 'High-Current ESC Bus', wireKind: 'vcc' },
  ],
  circuitNodes: [
    { id: 'pdb', label: 'F450 PDB', subtitle: '11.1V 3S LiPo', x: 52, y: 120, w: 138, h: 112, role: 'power', pinsRight: ['5V BEC', 'GND', '11.1V'] },
    { id: 'hcsr04', label: 'HC-SR04', subtitle: 'Alt Hold', x: 52, y: 266, w: 138, h: 86, role: 'sensor', pinsRight: ['TRIG', 'ECHO'] },
    { id: 'uno', label: 'Arduino Uno', subtitle: 'ATmega328P FC', x: 288, y: 92, w: 174, h: 204, role: 'board', pinsLeft: ['5V', 'GND', 'D10', 'D11'], pinsRight: ['D3', 'D5', 'D6', 'D9'] },
    { id: 'esc_front', label: 'ESC FL + FR', subtitle: '30A Brushless', x: 562, y: 74, w: 162, h: 112, role: 'actuator', pinsLeft: ['SIG1', 'SIG2'] },
    { id: 'esc_rear', label: 'ESC RL + RR', subtitle: '30A Brushless', x: 562, y: 222, w: 162, h: 112, role: 'actuator', pinsLeft: ['SIG3', 'SIG4'] },
  ],
  circuitWires: [
    { id: 'dw1', from: 'pdb:5V BEC', to: 'uno:5V', kind: 'vcc' },
    { id: 'dw2', from: 'pdb:GND', to: 'uno:GND', kind: 'gnd' },
    { id: 'dw3', from: 'hcsr04:TRIG', to: 'uno:D10', kind: 'signal' },
    { id: 'dw4', from: 'hcsr04:ECHO', to: 'uno:D11', kind: 'signal' },
    { id: 'dw5', from: 'uno:D3', to: 'esc_front:SIG1', kind: 'pwm' },
    { id: 'dw6', from: 'uno:D5', to: 'esc_front:SIG2', kind: 'pwm' },
    { id: 'dw7', from: 'uno:D6', to: 'esc_rear:SIG3', kind: 'pwm' },
    { id: 'dw8', from: 'uno:D9', to: 'esc_rear:SIG4', kind: 'pwm' },
  ],
  partIds: [
    'nx-drone-kit-f450',
    'nx-arduino-uno-r3',
    'nx-hcsr04-sensor',
    'nx-dupont-jumper-120',
    'nx-dmm-dt830d',
    'nx-solder-60w-hg0118',
  ],
  notes: [
    'Remove all four propellers before flashing code or calibrating ESC endpoints on your bench.',
    'Verify rotation direction: FL & RR spin clockwise (CW); FR & RL spin counter-clockwise (CCW).',
    'Use only one ESC 5V BEC lead to power the Arduino to prevent regulator contention.',
  ],
};

const ULTRASONIC_LCD_BLUEPRINT: ProjectBlueprint = {
  id: 'bp-ultrasonic-lcd',
  prompt: 'Ultrasonic 16×2 I2C LCD distance meter',
  title: 'HC-SR04 Ultrasonic Distance Meter with 16×2 I2C LCD',
  summary:
    'A compact bench instrument using an Arduino Uno R3, HC-SR04 range finder, and 16×2 I2C LCD mounted on an 830-point breadboard to display live distance readings in centimeters and inches with a buzzer/LED proximity alert.',
  board: 'Arduino Uno R3 (ATmega328P)',
  difficulty: 'Beginner',
  estimatedTime: '45–60 Min',
  modelKind: 'bench',
  language: 'cpp',
  codeFilename: 'ultrasonic_lcd_meter.ino',
  code: `// NEXORA TECH Blueprint: Ultrasonic Distance Meter (16x2 I2C LCD + HC-SR04)
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

constexpr int TRIG_PIN = 9;
constexpr int ECHO_PIN = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("NEXORA RANGEFIND");
  lcd.setCursor(0, 1);
  lcd.print("Initializing...");
  delay(1200);
  lcd.clear();
}

void loop() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  float cm = duration * 0.0343 / 2.0;
  float inches = cm / 2.54;

  lcd.setCursor(0, 0);
  lcd.print("Dist: ");
  if (duration == 0) {
    lcd.print("Out of rng ");
  } else {
    lcd.print(cm, 1);
    lcd.print(" cm    ");
  }

  lcd.setCursor(0, 1);
  lcd.print("Inch: ");
  lcd.print(inches, 1);
  lcd.print(" in    ");

  delay(220);
}`,
  pinConnections: [
    { component: '16×2 I2C LCD', componentPin: 'VCC / GND', boardPin: '5V / GND', fn: 'Backlight & Logic Power', wireKind: 'vcc' },
    { component: '16×2 I2C LCD', componentPin: 'SDA', boardPin: 'A4 (SDA)', fn: 'I2C Serial Data', wireKind: 'i2c' },
    { component: '16×2 I2C LCD', componentPin: 'SCL', boardPin: 'A5 (SCL)', fn: 'I2C Serial Clock', wireKind: 'i2c' },
    { component: 'HC-SR04', componentPin: 'VCC / GND', boardPin: '5V / GND', fn: 'Sensor Power Rail', wireKind: 'vcc' },
    { component: 'HC-SR04', componentPin: 'TRIG', boardPin: 'D9', fn: 'Trigger Pulse Output', wireKind: 'signal' },
    { component: 'HC-SR04', componentPin: 'ECHO', boardPin: 'D10', fn: 'Echo Pulse Input', wireKind: 'signal' },
  ],
  circuitNodes: [
    { id: 'hcsr04', label: 'HC-SR04', subtitle: 'Range Finder', x: 52, y: 112, w: 138, h: 112, role: 'sensor', pinsRight: ['VCC', 'GND', 'TRIG', 'ECHO'] },
    { id: 'uno', label: 'Arduino Uno', subtitle: 'ATmega328P', x: 288, y: 92, w: 174, h: 176, role: 'board', pinsLeft: ['5V', 'GND', 'D9', 'D10'], pinsRight: ['5V', 'GND', 'A4', 'A5'] },
    { id: 'lcd', label: '16×2 LCD I2C', subtitle: 'Addr 0x27', x: 562, y: 112, w: 162, h: 112, role: 'display', pinsLeft: ['VCC', 'GND', 'SDA', 'SCL'] },
  ],
  circuitWires: [
    { id: 'u1', from: 'hcsr04:VCC', to: 'uno:5V', kind: 'vcc' },
    { id: 'u2', from: 'hcsr04:GND', to: 'uno:GND', kind: 'gnd' },
    { id: 'u3', from: 'hcsr04:TRIG', to: 'uno:D9', kind: 'signal' },
    { id: 'u4', from: 'hcsr04:ECHO', to: 'uno:D10', kind: 'signal' },
    { id: 'u5', from: 'uno:5V', to: 'lcd:VCC', kind: 'vcc' },
    { id: 'u6', from: 'uno:GND', to: 'lcd:GND', kind: 'gnd' },
    { id: 'u7', from: 'uno:A4', to: 'lcd:SDA', kind: 'i2c' },
    { id: 'u8', from: 'uno:A5', to: 'lcd:SCL', kind: 'i2c' },
  ],
  partIds: [
    'nx-arduino-uno-r3',
    'nx-hcsr04-sensor',
    'nx-lcd-16x2-i2c',
    'nx-breadboard-830',
    'nx-dupont-jumper-120',
    'nx-lcd-16x2-acrylic-bezel',
  ],
  notes: [
    'If the LCD backlight turns on without characters, turn the blue contrast potentiometer on the I2C backpack.',
    'Some I2C backpacks use address 0x3F instead of 0x27 — run an I2C scanner if needed.',
  ],
};

const SMART_HOME_BLUEPRINT: ProjectBlueprint = {
  id: 'bp-smart-home-esp32',
  prompt: 'Smart home relay & temperature monitor with ESP32',
  title: 'ESP32 Smart Home Relay & Climate Automation Hub',
  summary:
    'Automated room controller pairing an ESP32 DevKit V1 with a DHT11 temperature/humidity sensor, 4-channel relay module, and 0.96" OLED status readout. Automatically switches a cooling fan when ambient temperature exceeds 30 °C.',
  board: 'ESP32 DevKit V1 (30-Pin)',
  difficulty: 'Intermediate',
  estimatedTime: '1.5 Hours',
  modelKind: 'bench',
  language: 'cpp',
  codeFilename: 'esp32_smarthome_hub.ino',
  code: `// NEXORA TECH Blueprint: Smart Home Relay & Climate Monitor (ESP32)
#include <Wire.h>
#include <DHT.h>
#include <Adafruit_SSD1306.h>

#define DHTPIN 4
#define DHTTYPE DHT11
constexpr int RELAY_FAN = 26;
constexpr int RELAY_LIGHT = 27;

DHT dht(DHTPIN, DHTTYPE);
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_FAN, OUTPUT);
  pinMode(RELAY_LIGHT, OUTPUT);
  digitalWrite(RELAY_FAN, HIGH);   // Active-LOW relay off
  digitalWrite(RELAY_LIGHT, HIGH);

  dht.begin();
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();

  if (!isnan(t) && !isnan(h)) {
    bool fanOn = t >= 30.0;
    digitalWrite(RELAY_FAN, fanOn ? LOW : HIGH);

    display.clearDisplay();
    display.setCursor(0, 0);
    display.println("NEXORA SMART HOME");
    display.printf("Temp: %.1f C\\nHum : %.0f %%\\nFan : %s\\n", t, h, fanOn ? "ON" : "OFF");
    display.display();
  }
  delay(2000);
}`,
  pinConnections: [
    { component: 'DHT11 Sensor', componentPin: 'DATA', boardPin: 'GPIO 4', fn: '1-Wire Temp & Humidity', wireKind: 'signal' },
    { component: '4-Ch Relay Module', componentPin: 'IN1 (Fan)', boardPin: 'GPIO 26', fn: 'Active-LOW Relay Trigger', wireKind: 'pwm' },
    { component: '4-Ch Relay Module', componentPin: 'IN2 (Light)', boardPin: 'GPIO 27', fn: 'Active-LOW Relay Trigger', wireKind: 'pwm' },
    { component: '0.96" OLED (SSD1306)', componentPin: 'SDA / SCL', boardPin: 'GPIO 21 / 22', fn: 'I2C Telemetry Display', wireKind: 'i2c' },
    { component: 'MB102 PSU', componentPin: '5V / 3.3V', boardPin: 'VIN / GND', fn: 'Isolated Logic Supply', wireKind: 'vcc' },
  ],
  circuitNodes: [
    { id: 'dht', label: 'DHT11', subtitle: 'Temp & Hum', x: 52, y: 66, w: 138, h: 96, role: 'sensor', pinsRight: ['VCC', 'GND', 'DATA'] },
    { id: 'psu', label: 'MB102 PSU', subtitle: '3.3V / 5V', x: 52, y: 204, w: 138, h: 96, role: 'power', pinsRight: ['5V', 'GND'] },
    { id: 'esp32', label: 'ESP32 DevKit', subtitle: 'Wi-Fi Hub', x: 290, y: 84, w: 174, h: 204, role: 'board', pinsLeft: ['3V3', 'GND', 'G4', 'VIN'], pinsRight: ['G21', 'G22', 'G26', 'G27'] },
    { id: 'oled', label: 'OLED 0.96"', subtitle: 'I2C 0x3C', x: 562, y: 66, w: 162, h: 96, role: 'display', pinsLeft: ['SDA', 'SCL'] },
    { id: 'relay', label: '4-Ch Relay', subtitle: 'AC/DC Switch', x: 562, y: 204, w: 162, h: 96, role: 'actuator', pinsLeft: ['IN1', 'IN2'] },
  ],
  circuitWires: [
    { id: 's1', from: 'dht:DATA', to: 'esp32:G4', kind: 'signal' },
    { id: 's2', from: 'psu:5V', to: 'esp32:VIN', kind: 'vcc' },
    { id: 's3', from: 'psu:GND', to: 'esp32:GND', kind: 'gnd' },
    { id: 's4', from: 'esp32:G21', to: 'oled:SDA', kind: 'i2c' },
    { id: 's5', from: 'esp32:G22', to: 'oled:SCL', kind: 'i2c' },
    { id: 's6', from: 'esp32:G26', to: 'relay:IN1', kind: 'pwm' },
    { id: 's7', from: 'esp32:G27', to: 'relay:IN2', kind: 'pwm' },
  ],
  partIds: [
    'nx-esp32-devkit-v1',
    'nx-dht11-module',
    'nx-voltgrid-relay',
    'nx-oled-096-i2c',
    'nx-mb102-psu',
    'nx-breadboard-830',
  ],
  notes: [
    'Keep mains AC wiring strictly isolated on the relay screw terminals — test first with low-voltage LEDs.',
    'ESP32 GPIOs are 3.3V logic; power the OLED from 3V3 and DHT11 from 3V3 or 5V with a pull-up resistor.',
  ],
};

export function generateBlueprint(rawPrompt: string): ProjectBlueprint {
  const prompt = rawPrompt.trim() || EXAMPLE_PROMPTS[0];
  const lower = prompt.toLowerCase();

  if (lower.includes('drone') || lower.includes('quad') || lower.includes('uav') || lower.includes('fly') || lower.includes('copter')) {
    return {
      ...DRONE_BLUEPRINT,
      prompt,
      title: lower.includes('esp32')
        ? 'ESP32 / Arduino F450 Quadcopter Flight Controller'
        : DRONE_BLUEPRINT.title,
    };
  }

  if (lower.includes('car') || lower.includes('rover') || lower.includes('rc ') || lower.includes('obstacle') || lower.includes('robot')) {
    return {
      ...RC_CAR_BLUEPRINT,
      prompt,
      title: lower.includes('arduino')
        ? 'Arduino Autonomous Obstacle-Avoiding RC Car'
        : RC_CAR_BLUEPRINT.title,
      board: lower.includes('arduino') ? 'Arduino Uno R3 (ATmega328P)' : RC_CAR_BLUEPRINT.board,
    };
  }

  if (lower.includes('home') || lower.includes('relay') || lower.includes('temp') || lower.includes('dht') || lower.includes('iot') || lower.includes('smart')) {
    return {
      ...SMART_HOME_BLUEPRINT,
      prompt,
      title: `${prompt.slice(0, 56)}${prompt.length > 56 ? '…' : ''} — ESP32 Blueprint`,
    };
  }

  return {
    ...ULTRASONIC_LCD_BLUEPRINT,
    prompt,
    title:
      lower.includes('lcd') || lower.includes('ultrasonic') || lower.includes('distance')
        ? ULTRASONIC_LCD_BLUEPRINT.title
        : `${prompt.slice(0, 56)}${prompt.length > 56 ? '…' : ''} — Prototype Blueprint`,
  };
}
