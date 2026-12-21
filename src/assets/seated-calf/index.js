import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'seated-calf',
		workKey: 'raise',
		seatY: 0.48,
		seatZ: 0.15,
		back: true,
		work() {

			const group = new THREE.Group();
			group.name = 'arm';
			const knee = mesh( pad( 0.36, 0.16, 0.05 ), 'upholstery', 'thigh-pad', group );
			knee.position.set( 0.04, 0.62, 0.32 );
			mesh( box( 0.4, 0.04, 0.18, 0.006 ), 'plastic', 'foot-platform', group ).position.set( 0.04, 0.16, 0.42 );
			mesh( tubeBetween( V( 0.04, 0.1, 0.28 ), V( 0.04, 0.16, 0.42 ), 0.04, 0.03 ), 'arm', 'platform-post', group );
			const cable = V( -0.46, 0.35, 0.2 );
			return { group, cable, apply( u ) { const dy = u * 0.08; group.position.y = dy; return V( 0, dy, 0 ); } };
		
		},
	} );

}
