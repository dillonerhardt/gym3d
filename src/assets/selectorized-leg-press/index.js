import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'selectorized-leg-press',
		workKey: 'press',
		seatY: 0.48,
		seatZ: -0.05,
		back: true,
		work() {

			const group = new THREE.Group();
			group.name = 'arm';
			mesh( box( 0.42, 0.32, 0.035, 0.006 ), 'plastic', 'foot-plate', group ).position.set( 0.04, 0.4, 0.52 );
			mesh( tubeBetween( V( 0.04, 0.22, 0.18 ), V( 0.04, 0.28, 0.5 ), 0.04, 0.03 ), 'arm', 'press-link', group );
			const cable = V( -0.46, 0.4, 0.3 );
			return { group, cable, apply( u ) { const dz = u * 0.24; group.position.z = dz; return V( 0, 0, dz ); } };
		
		},
	} );

}
