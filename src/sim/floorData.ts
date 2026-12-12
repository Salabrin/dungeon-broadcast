import {kinds,plans,packTables,pairs} from './plans';
import {fillTables} from './floorContent';
import {RULES} from './rules';

// Only generation inputs travel with a request. Content definitions and geometry
// constants remain shared. No temporary writes to the live simulation's rules.
const {floor,weights,roomTarget,sealedRooms,shortcutSaving,passageNeeds,gateDepth,
  levelPerDepth,maxLevel,containerLimit,containers,levelsPerGearTier,campSupplies}=RULES;
export const defaults={floor,weights,roomTarget,sealedRooms,shortcutSaving,passageNeeds,
  gateDepth,levelPerDepth,maxLevel,containerLimit,containers,levelsPerGearTier,campSupplies,
  kinds,plans,pack:packTables,pairs,fill:fillTables};
export type FloorData=typeof defaults;
