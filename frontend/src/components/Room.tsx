import { useTexture } from '@react-three/drei';
import { useLayoutEffect } from 'react';
import { SRGBColorSpace } from 'three';
import { Armchair } from './room/Armchair';
import { FestiveChieftainWeapon } from './room/FestiveChieftainWeapon';
import { Fireplace } from './room/Fireplace';
import { FloorAndWalls } from './room/FloorAndWalls';
import { FloorLamp, WarmLighting } from './room/Lighting';
import { MeetupPainting } from './room/MeetupPainting';
import { MEETUP_PHOTO_SRC } from './room/meetupPhoto';
import { BackShelf, Bookcase, SideShelf } from './room/Shelves';
import { SideTable } from './room/SideTable';
import { FloorToys } from './room/Toys';
import { WindowView } from './room/WindowView';
import { Wreath } from './room/Wreath';

export { MEETUP_PHOTO_SRC } from './room/meetupPhoto';

const ROOM_ARTWORK = {
  meetup: MEETUP_PHOTO_SRC,
  crest: '/clan/crest-festive.webp',
};

export default function CozyRoom({ onOpenMeetupPhoto }: { onOpenMeetupPhoto?: () => void }) {
  const { meetup, crest } = useTexture(ROOM_ARTWORK);
  useLayoutEffect(() => {
    meetup.colorSpace = SRGBColorSpace;
    meetup.anisotropy = 8;
  }, [meetup]);

  return (
    <group>
      <FloorAndWalls />
      <WindowView />
      <Fireplace crest={crest} />
      <Bookcase />
      <Armchair />
      <FestiveChieftainWeapon />
      <SideTable />
      <FloorLamp />
      <SideShelf />
      <BackShelf />
      <MeetupPainting photo={meetup} onOpen={onOpenMeetupPhoto} />
      <Wreath />
      <FloorToys />
      <WarmLighting />
    </group>
  );
}
