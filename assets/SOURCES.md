# Industrial Photo Sources & Deterministic Processing

All 14 photographic plates were sourced from openly licensed Wikimedia Commons photographs and processed deterministically in Python (`Pillow` + `NumPy`) using Bill Atkinson 1-bit error diffusion and jittered halftone stippling (`#F4F2EC` paper, `#141413` ink, `#D9431F` mark). Zero AI image generation was used.

| Slug | Subject | Wikimedia Commons Source | License | Attribution |
|---|---|---|---|---|
| `vernier-caliper` | Mechanical vernier caliper scale | [File:Vernier Caliper.jpg](https://commons.wikimedia.org/wiki/File:Vernier_Caliper.jpg) | CC BY-SA 4.0 | Jeremyida002 |
| `cnc-spindle` | CNC milling / 3D print spindle assembly | [File:3Dprint CNC spindle.jpg](https://commons.wikimedia.org/wiki/File:3Dprint_CNC_spindle.jpg) | CC BY-SA 4.0 | David English |
| `pcb-macro` | Printed circuit board trace macro | [File:Macro circuit board.JPG](https://commons.wikimedia.org/wiki/File:Macro_circuit_board.JPG) | CC BY-SA 4.0 | Ingo Dierking |
| `lathe-arbor` | Lathe chuck and threaded steel arbor | [File:Lathe Threaded Arbor With Bolt.jpg](https://commons.wikimedia.org/wiki/File:Lathe_Threaded_Arbor_With_Bolt.jpg) | CC BY-SA 4.0 | David English |
| `voron-extruder` | Direct-drive extruder carriage assembly | [File:Voron extruder complex.jpg](https://commons.wikimedia.org/wiki/File:Voron_extruder_complex.jpg) | CC BY-SA 2.0 | disinterpreter |
| `pantograph-mill` | Pantograph milling spindle head | [File:Pantograph milling machine 001.jpg](https://commons.wikimedia.org/wiki/File:Pantograph_milling_machine_001.jpg) | CC BY-SA 3.0 | Three-quarter-ten |
| `cnc-shield-stepper` | CNC shield controller and NEMA 17 stepper | [File:Arduino UNO compatible board, CNC shield stepper motor controller, and a NEMA 17 stepper motor.jpg](https://commons.wikimedia.org/wiki/File:Arduino_UNO_compatible_board,_CNC_shield_stepper_motor_controller,_and_a_NEMA_17_stepper_motor.jpg) | CC BY-SA 4.0 | DotEagle |
| `nema17-motor` | NEMA 17 stepper motor assembly | [File:Nema 17 Stepper Motor.jpg](https://commons.wikimedia.org/wiki/File:Nema_17_Stepper_Motor.jpg) | CC BY-SA 2.0 | oomlout |
| `grundig-oscilloscope` | Grundig W 2-13 bench oscilloscope | [File:Grundig oscilloscope W 2-13.jpg](https://commons.wikimedia.org/wiki/File:Grundig_oscilloscope_W_2-13.jpg) | CC0 | Wolfgang Stief from Tittmoning, Germany |
| `heathkit-oscilloscope` | Analog CRT bench oscilloscope front panel | [File:Heathkit Oscilloscope.jpg](https://commons.wikimedia.org/wiki/File:Heathkit_Oscilloscope.jpg) | CC BY 2.0 | Jeff Keyzer |
| `micrometer` | Precision screw-gauge micrometer | [File:Micrometer (screw gauge).jpg](https://commons.wikimedia.org/wiki/File:Micrometer_(screw_gauge).jpg) | CC BY-SA 4.0 | Al Riaz Uddin |
| `rotring-compass` | Technical drafting compass & 0.5mm nib | [File:Rotring S0214750 with Rapidograph 0.5 mm drawing 1.5–15 mm circles.jpg](https://commons.wikimedia.org/wiki/File:Rotring_S0214750_with_Rapidograph_0.5_mm_drawing_1.5%E2%80%9315_mm_circles.jpg) | CC BY-SA 4.0 | Lucasbosch |
| `hp67-drivetrain` | Electromechanical motor & gear drive train | [File:Card reader unit from calculator HP-67 with motor and drive train, el. connection to mainboard (above).jpg](https://commons.wikimedia.org/wiki/File:Card_reader_unit_from_calculator_HP-67_with_motor_and_drive_train,_el._connection_to_mainboard_(above).jpg) | CC BY 2.0 | leighklotz |
| `industrial-crane` | Overhead steel industrial crane structure | [File:Industrial crane - geograph.org.uk - 7434638.jpg](https://commons.wikimedia.org/wiki/File:Industrial_crane_-_geograph.org.uk_-_7434638.jpg) | CC BY-SA 2.0 | Jay Pea |

## 3D `.glb` Interactive Model Sources

Openly licensed Khronos glTF-Binary (`.glb`) 3D mechanical models stored in `assets/models/` for interactive Three.js `AsciiSimulation` rendering, with deterministic Phong-shaded ASCII plates and 24-frame rotating GIFs.

| Slug | File & Geometry | Source | License |
|---|---|---|---|
| `gearbox-assy` | `GearboxAssy.glb` (646,064 tris) | [Gearbox Assembly (Khronos CAD)](https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/GearboxAssy) | CC BY 4.0 / Khronos Sample |
| `2cylinder-engine` | `2CylinderEngine.glb` (121,496 tris) | [2-Cylinder Engine (Khronos CAD)](https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/2CylinderEngine) | CC BY 4.0 / Khronos Sample |
| `reciprocating-saw` | `ReciprocatingSaw.glb` (198,470 tris) | [Reciprocating Saw (Khronos CAD)](https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/ReciprocatingSaw) | CC BY 4.0 / Khronos Sample |
| `chronograph-watch` | `ChronographWatch.glb` (100,002 tris) | [Chronograph Watch (Khronos Sample)](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ChronographWatch) | CC BY 4.0 / Khronos Sample |
