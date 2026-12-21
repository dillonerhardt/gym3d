import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'seated-row',
		workKey: 'pull',
		seatY: 0.48,
		seatZ: 0.42,
		back: false,
		work() {

			const group = new THREE.Group();
			group.name = 'arm';
			mesh( pad( 0.28, 0.22, 0.05 ), 'upholstery', 'chest-pad', group ).rotation.x = Math.PI / 2;
			group.children.at( -1 ).position.set( 0.04, 0.78, 0.18 );
			mesh( box( 0.36, 0.04, 0.16, 0.006 ), 'plastic', 'foot-plate', group ).position.set( 0.04, 0.12, 0.55 );
			const handle = mesh( tubeBetween( V( -0.16, 0.72, 0.02 ), V( 0.16, 0.72, 0.02 ), 0.028, 0.028 ), 'arm', 'row-handle', group );
			mesh( box( 0.04, 0.04, 0.1, 0.006 ), 'grips', 'grip-left', group ).position.set( -0.18, 0.72, 0.02 );
			mesh( box( 0.04, 0.04, 0.1, 0.006 ), 'grips', 'grip-right', group ).position.set( 0.18, 0.72, 0.02 );
			const cable = V( -0.46, 0.72, 0.02 );
			return { group, cable, apply( u ) { const dz = -u * 0.26; group.position.z = dz; return V( 0, 0, dz ); } };
		
		},
	} );

}
