import motion from './buttons/motion.mjs';
import surface from './buttons/surface.mjs';
import transform from './buttons/transform.mjs';
import feedback from './buttons/feedback.mjs';
import actions from './buttons/actions.mjs';
import controls from './buttons/controls.mjs';
import inputs from './inputs.mjs';

export const components = [
  ...motion,
  ...surface,
  ...transform,
  ...feedback,
  ...actions,
  ...controls,
  ...inputs
];
