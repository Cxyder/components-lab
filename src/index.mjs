import motion from './buttons/motion.mjs';
import surface from './buttons/surface.mjs';
import transform from './buttons/transform.mjs';
import feedback from './buttons/feedback.mjs';
import actions from './buttons/actions.mjs';
import controls from './buttons/controls.mjs';
import inputs from './inputs.mjs';
import { squash, hold, magnet, deploy, liquid, command } from './interactions/actions.mjs';
import { velocity, scrubber } from './interactions/ranges.mjs';
import { glide, origin, search, tabs } from './interactions/navigation.mjs';
import { skeleton, shared, parallax, accordion } from './interactions/cards.mjs';
import { inbox, cascade, stack, undo } from './interactions/lists.mjs';
import actionKeys from './interactions/action-keys.mjs';
import navbars from './interactions/navbars.mjs';

export const components = [
  ...motion,
  ...surface,
  ...transform,
  ...feedback,
  ...actions,
  ...controls,
  ...inputs,
  squash,
  hold,
  magnet,
  glide,
  skeleton,
  deploy,
  origin,
  search,
  velocity,
  liquid,
  shared,
  inbox,
  cascade,
  scrubber,
  tabs,
  stack,
  accordion,
  command,
  parallax,
  undo,
  ...actionKeys,
  ...navbars
];
