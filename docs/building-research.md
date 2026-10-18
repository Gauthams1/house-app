# Residential building workflow research

Research date: 14 October 2026. Customers: sole practitioners, residential studios
and BIM teams. Direction: Adaptive Canvas + Precision BIM.

## Site and levels

The land parcel contains the building. Start with a measured plot, setbacks, north
and footprint. Show containment conflicts without silently clipping the house.
Survey coordinates, terrain and excavation require additional geometry; label a
flat plot explicitly. Use metres and explicit elevations: ground datum, positive
upper levels and negative basement levels. Assign rooms and hosted objects to
levels. Keep active-floor editing separate from whole-building visibility.

[Graphisoft: About Stories](https://help.graphisoft.com/AC/18/INT/AC18Help/03_2_Views_Virtual_Building/03_2_Views_Virtual_Building-6.htm)
and [Show on Stories](https://help.graphisoft.com/AC/22/INT/_AC22_Help/050_ViewsVB/050_ViewsVB-13.htm)
support the ownership/display distinction. Documentation versions are in the URLs.

## Openings and finishes

Windows need a host wall, offset, width, sill and clear height. Their void is between
sill and head; doors start at floor level. Validate wall span, head height and overlap.
Windows do not provide doorway access. Hosted objects follow their room and floor.
Frame/glazing, inside wall finish, outside wall finish and flooring are distinct.
Thickness and height are geometry properties rather than material names. Shared
boundaries eventually need physical-wall ownership; room-derived walls are schematic.

[Graphisoft: Sill or Header Heights](https://help.graphisoft.com/AC/28/INT/_AC28_Help/040_ElementsVB/040_ElementsVB-310.htm),
[Positioning](https://help.graphisoft.com/AC/28/INT/_AC28_Help/150_UserInterfaceToolSettings/150_UserInterfaceToolSettings-16.htm),
and [Wall Parameters](https://help.graphisoft.com/AC/28/INT/_AC28_Help/060_ElementParameters/060_ElementParameters-30.htm)
inform these decisions.

## Circulation

Stairs and ramps connect explicit source/target levels. Rise derives from elevation
difference. Stair riser count is an integer; derive actual riser height and tread
from rise and run. Ramp slope derives from rise/run. Level edits must recalculate
connections. Landings, guardrails, headroom and slab openings are separate geometry;
a flight crossing a solid slab is not a complete stair. Jurisdictional compliance
needs applicable rules and professional review; dimensions alone are not approval.

[Autodesk: Stair Dimensions](https://help.autodesk.com/cloudhelp/2014/ENU/Revit/files/GUID-7EA40FA9-3128-45B2-B794-8E33036E9D9B.htm)
and [Ramps](https://help.autodesk.com/cloudhelp/2025/ENU/Revit-ArchDesign/files/GUID-0DB198BA-34E6-4334-ACEE-EF1A2EBAD39C.htm)
inform the linked-level workflow.

## Acceptance journey

Create house → define plot/buildable zone → footprint → ground rooms/entry → basement
and upper levels → per-floor furniture → interior/facade finishes → sized hosted
windows → stairs/ramp → plans/stacked 3D → resolve warnings → undo/redo → save/reopen.

Test duplicate/delete levels with hosted objects and connections, undersized plot,
negative basements, unequal level heights, wall-edge/too-high/overlapping windows,
stale drag after floor change, reviewer policy, missing assets and recovery.
Verify real pointer behavior, both themes and native/browser coverage separately.

## Optimization

Keep original assets intact. Load only visible furniture. Use stable IDs and dirty
scene updates; separate document revision from camera state. Cache decoded resources
with bounded eviction and ownership-safe disposal. Measure multi-floor timing and
memory before claiming improvement. Design generation comes before implementation
tickets. Do not recreate deleted completed tickets.
