import type { AnimalSpeciesId } from "@/core/types/animal";
import type { QuadrupedShape } from "./animal-shape";
import { lionessShape } from "../lioness/model";
import { cheetahShape } from "../cheetah/model";
import { gazelleShape } from "../gazelle/model";
import { zebraShape } from "../zebra/model";
import { deerShape } from "../deer/model";
import { foxShape } from "../fox/model";
import { wolfShape } from "../wolf/model";
import { lynxShape } from "../lynx/model";
import { fennecShape } from "../fennec/model";
import { rabbitShape } from "../rabbit/model";
import { hareShape } from "../hare/model";
import { jerboaShape } from "../jerboa/model";
export const QUADRUPED_SHAPES = {
 lioness:lionessShape,
 cheetah:cheetahShape,
 gazelle:gazelleShape,
 zebra:zebraShape,
 deer:deerShape,
 fox:foxShape,
 wolf:wolfShape,
 lynx:lynxShape,
 fennec:fennecShape,
 rabbit:rabbitShape,
 hare:hareShape,
 jerboa:jerboaShape,
} satisfies Readonly<Record<Exclude<AnimalSpeciesId,"falcon"|"golden-eagle">,QuadrupedShape>>;
