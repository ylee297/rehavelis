import { appShapes } from "./app-shapes";
import { maleShapes, type AnatomyShape } from "./male-shapes";

export { ANATOMY_CANVAS, type AnatomyShape, type AnatomyView } from "./male-shapes";

/** All artwork shapes: Open-Muscle-Map geometry plus the app's own shapes. */
export const anatomyShapes: AnatomyShape[] = [...maleShapes, ...appShapes];
