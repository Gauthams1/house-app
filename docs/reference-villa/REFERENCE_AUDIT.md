# Reference villa: image and capability audit

Approved 2026-10-16: preserve the earlier 25-cent site and adapt the image programme.
Reference is ../../../../references/north-garden-villa-reference.png.
The collage is a design brief, not a dimensionally consistent survey or CAD drawing.

## Literal evidence vs inference

Visible: north road, extended shaded north veranda, two above-ground storeys, basement
parking, roof solar, rear/south balcony and outdoor dining, double-height living,
white plaster, stone spine, timber slats/soffits, glazing, tropical landscaping.
Basement labels: 3-car parking 38×20 ft, storage 10×12, stair lobby 8×12, services12×12.
Ground labels: bedroom2 14×14, parents14×15, living18×20, dining14×16, show kitchen12×13,
work kitchen10×12, utility8×12, two baths6×9, veranda52×10 ft.
First labels: bedroom4 14×14, lounge16×20, master18×16, WIR8×10, bath10×10,
upper gallery/open-to-below, south balcony52×8 ft. All approximate image readings.
Section labels: basement10 ft, ground clear10.5 ft, first clear10 ft.

52×78 ft gives 4056 sq ft / 376.815 m², about9.31 cents; this is incompatible with
25 cents. The floor captions (~1950 sq ft each) conflict with room sums and full-width
verandas. Do not claim exact reconstruction of those labels.

## Adapted concept dimensions

Site 28 × 36.1326466 m ≈1011.714 m² (25 cents), north at y=0. House footprint
x=3,y=8,width=16,depth=15.5 m. The wider site admits an east vehicle ramp and front/rear
gardens. Veranda and exterior projections are separate assemblies, not closed rooms.
Levels: B1=-3.30 m, G=0, L1=3.45 m; clear heights about3.05/3.20/3.05 m. Roof≈6.50 m.
The floor/roof/slab thicknesses must be explicit; clear height is not floor pitch.
Exact survey boundaries, setbacks and structural/ramp engineering remain unspecified.

Ground arrangement: west bedroom/bath/kitchen wing, central living/dining/work kitchen
and service passage, east parents/bath/utility/stair wing. North shaded veranda.
First: bedroom4/bath and master west; north family lounge; central gallery with an
actual floor void above living; master bath/WIR south; east connected stair hall;
full south balcony with guarded edge. Basement: real parking area, 3 cars, storage,
services and stair lobby; east vehicle access with landing/apron and retaining walls.

## Existing app vs missing capability

Already real: plot/building/levels, rectangular rooms, hosted doors/windows, stairs,
ramps, interior/exterior finishes, furniture catalog, model commands/history,
portable/native files, floor plans, whole-house WebGL and structural scene tests.
Missing: typed roof/canopy/balcony/column/railing/parapet/solar/site objects; a generic
room-hosted double-height slab void; meaningful roof/site/section inspection; dedicated
authoring controls and component properties. Numeric rejection feedback and cluttered
opening labels remain usability issues. Asset catalog contains unavailable models:
use available local models or explicitly labelled parametric representations.

## Technical sources

buildingSMART distinguishes walls, slabs, roofs, stairs, ramps and columns as actual
building elements; openings are hosted features with a voiding relationship. This
informs typed components/hosted voids; this work does not implement IFC export.
https://standards.buildingsmart.org/IFC/RELEASE/IFC4_3/HTML/ifcsharedbldgelements/content.html
https://standards.buildingsmart.org/IFC/RELEASE/IFC4_3/HTML/lexical/IfcOpeningElement.htm

Three.js Shape/ExtrudeGeometry support slab holes; physical glass transmission needs
careful lighting/material ownership and has a rendering cost. Existing local textures
and GLB catalog should be reused; no new bulk downloads or photo-quality promises.
https://threejs.org/docs/pages/Shape.html
https://threejs.org/docs/pages/ExtrudeGeometry.html
https://threejs.org/docs/pages/MeshPhysicalMaterial.html

Production adaptation: 28 × 36.13264663 m = 1011.7141056 m² (25 cents). House envelope x3/y8, 16 × 15.5 m. Ground enclosed room area 200 m²; broad veranda outside enclosed rooms. First gallery slab void x8.6/y12.2, 3.8 × 3.8 m, hosted by First gallery FG, subtracting its actual slab above living GL; nominal side circulation strips 1.2 m before guard thickness. This differs from the prototype’s cross-level host adapter: the production void references the actual slab room on the same floor. Roof is an offset component, not an occupied level. Inferred room sizes, not a literal tracing of the inconsistent collage.
