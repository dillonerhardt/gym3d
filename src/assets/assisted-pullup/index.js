import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'assisted-pullup',
		workKey: 'assist',
		seatY: 0.2,
		seatZ: 0.05,
		back: false,
		work( { frame } ) {

			const group = new THREE.Group();
			group.name = 'arm';
			mesh( tubeBetween( V( -0.34, 0.08, 0.05 ), V( -0.34, 2.08, 0.05 ), 0.05, 0.045 ), 'frame', 'upright-left', frame );
			mesh( tubeBetween( V( 0.34, 0.08, 0.05 ), V( 0.34, 2.08, 0.05 ), 0.05, 0.045 ), 'frame', 'upright-right', frame );
			mesh( tubeBetween( V( -0.34, 2.08, 0.05 ), V( 0.34, 2.08, 0.05 ), 0.03, 0.03 ), 'metal', 'pullup-bar', frame );
			mesh( tubeBetween( V( -0.34, 1.15, 0.05 ), V( -0.34, 1.15, 0.28 ), 0.03, 0.03 ), 'frame', 'dip-left', frame );
			mesh( tubeBetween( V( 0.34, 1.15, 0.05 ), V( 0.34, 1.15, 0.28 ), 0.03, 0.03 ), 'frame', 'dip-right', frame );
			const knee = mesh( pad( 0.36, 0.22, 0.05 ), 'upholstery', 'knee-pad', group );
			knee.position.set( 0.04, 0.55, 0.12 );
			mesh( tubeBetween( V( 0.04, 0.2, 0.12 ), V( 0.04, 0.55, 0.12 ), 0.04, 0.035 ), 'arm', 'knee-post', group );
			const cable = V( -0.46, 0.7, 0.05 );
			return { group, cable, apply( u ) { const dy = u * 0.28; group.position.y = dy; return V( 0, dy, 0 ); } };

		},
	} );

}
