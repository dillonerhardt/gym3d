import { buildSkiErg } from '../_shared/cardio-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSkiErg( meta, options );

}
