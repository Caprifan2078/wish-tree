import { Armchair } from './room/Armchair';
import { FestiveChieftainWeapon } from './room/FestiveChieftainWeapon';
import { Fireplace } from './room/Fireplace';
import { FloorAndWalls } from './room/FloorAndWalls';
import { FloorLamp, WarmLighting } from './room/Lighting';
import { MeetupPainting } from './room/MeetupPainting';
import { BackShelf, Bookcase, SideShelf } from './room/Shelves';
import { SideTable } from './room/SideTable';
import { FloorToys } from './room/Toys';
import { WindowView } from './room/WindowView';
import { Wreath } from './room/Wreath';

export { MEETUP_PHOTO_SRC } from './room/meetupPhoto';

export default function CozyRoom({ onOpenMeetupPhoto }: { onOpenMeetupPhoto?: () => void }) {
  return (
    <group>
      <FloorAndWalls />
      <WindowView />
      <Fireplace />
      <Bookcase />
      <Armchair />
      <FestiveChieftainWeapon />
      <SideTable />
      <FloorLamp />
      <SideShelf />
      <BackShelf />
      <MeetupPainting onOpen={onOpenMeetupPhoto} />
      <Wreath />
      <FloorToys />
      <WarmLighting />
    </group>
  );
}
