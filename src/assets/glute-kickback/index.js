import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'glute-kickback',
		workKey: 'kick',
		seatY: 0.25,
		seatZ: 0.05,
		back: false,
		work() {

			const group = new THREE.Group();
			group.name = 'arm';
			const chest = mesh( pad( 0.32, 0.28, 0.05 ), 'upholstery', 'chest-pad', group );
			chest.rotation.x = -0.5;
			chest.position.set( 0.04, 1.15, 0.18 );
			mesh( tubeBetween( V( 0.04, 0.7, 0.05 ), V( 0.04, 1.12, 0.16 ), 0.045, 0.04 ), 'frame', 'chest-post', group );
			const lever = new THREE.Group();
			lever.name = 'kick-lever';
			lever.position.set( 0.04, 0.55, -0.05 );
			mesh( tubeBetween( V( 0.04, 0.2, -0.05 ), V( 0.04, 0.55, -0.05 ), 0.04, 0.035 ), 'frame', 'lever-post', group );
			group.add( lever );
			mesh( tubeBetween( V( 0, 0, 0 ), V( 0, -0.28, -0.16 ), 0.03, 0.03 ), 'arm', 'kick-arm', lever );
			const roller = mesh( pad( 0.16, 0.1, 0.04 ), 'upholstery', 'ankle-roller', lever );
			roller.position.set( 0, -0.3, -0.18 );
			const cable = V( -0.46, 0.55, -0.05 );
			return { group, cable, apply( u ) { lever.rotation.x = u * 0.8; return V( 0, 0, -u * 0.16 ); } };
		
		},
	} );

}
