// Dimensions in inches
pipe_length2 = 0.75; // Change this for height of riser
pipe_length = 1; // Length of the pipe
outer_diameter = 1; // Outer diameter of the pipe
inner_diameter = 3/16; // Diameter of the center screw hole

// Convert inches to millimeters (since OpenSCAD uses mm by default)
inch_to_mm = 25.4;
pipe_length_mm = pipe_length * inch_to_mm;
pipe_length2_mm = pipe_length2 * inch_to_mm;
outer_radius_mm = (outer_diameter / 2) * inch_to_mm;
inner_radius_mm = (inner_diameter / 2) * inch_to_mm;

// Create the pipe
difference() {
    // Outer cylinder
    cylinder(h=pipe_length2_mm, r=outer_radius_mm, center=false);

    // Inner cylinder (the hole)
    translate([0, 0, 0])
    cylinder(h=pipe_length_mm, r=inner_radius_mm, center=false);

    // Half-cylinder cutout to fit against another pipe
    translate([0, 0, pipe_length2_mm-(pipe_length_mm/2 - (outer_radius_mm))])
    rotate([90, 0, 0])
    cylinder(h=outer_radius_mm * 2, r=outer_radius_mm, center=true);
}
