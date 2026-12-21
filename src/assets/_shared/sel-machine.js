// Selectorized station used by the gap machines: stack tower, seat, one moving
// work group, and a cable whose stack lift is solved from constant length.
// The tower sits on -X. The cable runs in that plane. +Z is the front.
import * as THREE from 'three';
import { finishTag, initFinish } from '../../core/finish.js';
import { createWeightStack, createStackShroud } from './weight-stack.js';
import { createPulley, placePulley, sheavePitchRadius, senseFor, createRouteRig } from './cable-system.js';
import { mesh, box, tubeY, tubeBetween, pad, foot, seatOnFloor, V, X, Y, Z, I } from './piece-kit.js';

const CABLE_D = 0.0056;
const SHEAVE = { od: 4.5 * I, width: 0.023, cableDiameter: CABLE_D };
const PR = sheavePitchRadius( SHEAVE );

export const PLATES = Array.from( { length: 15 }, ( _, i ) => ( i === 0 ? { lb: 10, kg: 5, length: 0.255 } : { lb: 15, kg: 7, length: 0.28 } ) );

const clamp = ( v, a, b ) => Math.min( b, Math.max( a, v ) );

/**
 * @param {object} meta
 * @param {object} options
 * @param {object} spec
 * @param {string} spec.id
 * @param {string} spec.workKey          build option and userData setter stem, e.g. 'press' -> setPress
 * @param {number} [spec.seatY=0.48]
 * @param {number} [spec.seatZ=0.28]
 * @param {boolean} [spec.back=true]
 * @param {(api) => { group: THREE.Group, cable: THREE.Vector3, apply: (u:number)=>THREE.Vector3 }} spec.work
 *   apply(u) poses the work group and returns the cable-eye displacement from rest, in root space.
 */
export function buildSelectorized( meta, options, spec ) {

	const o = {
		[ spec.workKey ]: 0,
		selectedPlate: 6,
		seatHeight: 3,
		addOn: 0,
		units: 'lb',
		shroud: true,
		finish: undefined,
		...options,
	};
	const units = o.units === 'kg' ? 'kg' : 'lb';
	const root = new THREE.Group();
	root.name = spec.id;

	const towerX = - 0.46;
	const towerZ = - 0.22;
	const top = 1.62;
	const frame = new THREE.Group();
	frame.name = 'frame';
	root.add( frame );

	mesh( tubeY( 0.076, 0.05, top ), 'frame', 'tower-rear', frame ).position.set( towerX, 0, towerZ - 0.16 );
	mesh( tubeY( 0.076, 0.05, top ), 'frame', 'tower-front', frame ).position.set( towerX, 0, towerZ + 0.16 );
	mesh( tubeBetween( V( towerX, top - 0.02, towerZ - 0.16 ), V( towerX, top - 0.02, towerZ + 0.16 ), 0.05, 0.05 ), 'frame', 'tower-head', frame );
	mesh( tubeBetween( V( towerX, 0.08, towerZ - 0.16 ), V( towerX, 0.08, towerZ + 0.16 ), 0.06, 0.04 ), 'frame', 'tower-base', frame );
	mesh( tubeBetween( V( towerX, 0.09, towerZ + 0.16 ), V( 0.16, 0.09, spec.seatZ ?? 0.28 ), 0.06, 0.04 ), 'frame', 'floor-rail', frame );
	mesh( tubeY( 0.06, 0.05, ( spec.seatY ?? 0.48 ) - 0.08 ), 'frame', 'seat-post', frame ).position.set( 0.02, 0.08, spec.seatZ ?? 0.28 );
	foot( frame, towerX, towerZ - 0.16 );
	foot( frame, towerX, towerZ + 0.2 );
	foot( frame, 0.18, spec.seatZ ?? 0.28 );

	const stack = createWeightStack( {
		plates: PLATES,
		depth: 0.1,
		pitch: 0.0254,
		bottom: 0.16,
		rodSpacing: 0.156,
		rodDiameter: 0.019,
		rodSpan: [ 0.14, top - 0.12 ],
		fitting: 0.14,
		units,
		addOns: { count: 2, lb: 5, kg: 2.5, height: 0.05, park: top - 0.28 },
	} );
	stack.group.name = 'stack';
	stack.group.position.set( towerX, 0, towerZ );
	root.add( stack.group );

	if ( o.shroud !== false && o.shroud !== 'false' ) {

		const shroud = createStackShroud( { width: 0.28, y: [ 0.2, top - 0.08 ], x: towerX - 0.09, thickness: 0.006, clipYs: [ 0.28, top - 0.16 ], clipReach: 0.04, side: - 1 } );
		shroud.name = 'shroud';
		shroud.position.z = towerZ;
		root.add( shroud );

	}

	const seat = new THREE.Group();
	seat.name = 'seat';
	root.add( seat );
	const seatPad = mesh( pad( 0.34, 0.32, 0.055 ), 'upholstery', 'seat-pad', seat );
	seatPad.position.set( 0.04, spec.seatY ?? 0.48, spec.seatZ ?? 0.28 );
	if ( spec.back !== false ) {

		const back = mesh( pad( 0.32, 0.52, 0.05 ), 'upholstery', 'back-pad', seat );
		back.rotation.x = - Math.PI / 2 + 0.18;
		back.position.set( 0.04, ( spec.seatY ?? 0.48 ) + 0.28, ( spec.seatZ ?? 0.28 ) - 0.2 );

	}

	const pulleyCentre = V( towerX, top - 0.08, towerZ );
	const pulley = createPulley( { ...SHEAVE, housing: 'plates', slots: { sheave: 'sheaves', seal: 'rubber', hardware: 'hardware', housing: 'frame' } } );
	pulley.name = 'pulley';
	placePulley( pulley, pulleyCentre, X, Y );
	root.add( pulley );
	pulley.traverse( ( obj ) => { if ( obj.isMesh && /sheave/i.test( obj.name ) ) obj.userData.cableIgnore = true; } );

	const work = spec.work( { root, frame, seat, V } );
	work.group.name = work.group.name || 'arm';
	if ( work.group.parent !== root ) root.add( work.group );

	const shift = seatOnFloor( root );
	const eye0 = work.cable.clone().add( shift );
	const stackAnchor = stack.anchor.clone().add( stack.group.position );
	const nodes = [
		{ type: 'anchor', name: 'work eye', point: eye0.clone(), moves: 'arm' },
		{ type: 'pulley', name: 'top', centre: pulleyCentre.clone().add( shift ), axis: X.clone(), radius: PR, sense: 1 },
		{ type: 'anchor', name: 'stem', point: stackAnchor.clone(), moves: 'stack' },
	];
	const contact = V( nodes[ 1 ].centre.x, nodes[ 1 ].centre.y, nodes[ 1 ].centre.z + PR );
	nodes[ 1 ].sense = senseFor( nodes[ 1 ].centre, nodes[ 1 ].axis, contact, V( 0, - 1, 0 ) );

	let rig;
	try {

		rig = createRouteRig( {
			nodes,
			stackKey: 'stack',
			ratio: 1,
			cable: { radius: CABLE_D / 2, radialSegments: 10, arcSegments: 16 },
			maxLift: stack.maxLift,
		} );

	} catch ( err ) {

		// A route the solver rejects still gets a straight cable so the piece builds; lift stays visual.
		rig = null;
		root.userData.cableError = String( err.message ?? err );

	}

	if ( rig?.cable ) {

		rig.cable.mesh.name = 'cable';
		finishTag( rig.cable.mesh, 'cable', { seed: 1, params: { radius: CABLE_D / 2 } } );
		root.add( rig.cable.mesh );

	}

	const setter = 'set' + spec.workKey[ 0 ].toUpperCase() + spec.workKey.slice( 1 );
	const state = { [ spec.workKey ]: 0, lift: 0, selectedPlate: 6, seatHeight: 3, addOn: 0 };
	const seatBase = seat.position.clone();

	const applyWork = ( u ) => {

		const t = clamp( Number( u ) || 0, 0, 1 );
		const delta = work.apply( t );
		state[ spec.workKey ] = t;
		if ( rig ) {

			const solved = rig.set( { arm: delta } );
			state.lift = Math.min( stack.maxLift, Math.max( 0, solved.lift ) );
			stack.setLift( state.lift );

		} else stack.setLift( t * Math.min( 0.28, stack.maxLift ) );
		return state;

	};

	root.userData[ setter ] = applyWork;
	root.userData.setSelectedPlate = ( n ) => {

		state.selectedPlate = stack.setSelected( clamp( Math.round( Number( n ) || 1 ), 1, PLATES.length ) );
		return state.selectedPlate;

	};
	root.userData.setSeatHeight = ( n ) => {

		const k = clamp( Math.round( Number( n ) || 1 ), 1, 6 );
		seat.position.copy( seatBase ).add( V( 0, ( k - 3 ) * 0.025, 0 ) );
		state.seatHeight = k;
		return k;

	};
	root.userData.setAddOn = ( k ) => {

		state.addOn = stack.setAddOn( clamp( Math.round( Number( k ) || 0 ), 0, 2 ) );
		return state.addOn;

	};
	root.userData.state = state;
	root.userData.stack = stack;
	root.userData.parts = { frame, seat, arm: work.group, stack: stack.group, cable: rig?.cable?.mesh ?? null };
	root.userData.options = { ...o, units };

	root.userData.setSelectedPlate( o.selectedPlate );
	root.userData.setAddOn( o.addOn );
	root.userData.setSeatHeight( o.seatHeight );
	applyWork( o[ spec.workKey ] );
	return initFinish( root, meta, o.finish );

}

export function selFinishSlots() {

	return {
		arm: { label: 'Work arm', types: [ 'powderCoat', 'paint', 'ceramicCoat', 'bareSteel', 'zinc', 'chrome' ], default: { type: 'powderCoat', color: '#7d7c79', metalness: 0.35 }, presetFrom: 'accent' },
		metal: { label: 'Metal (guide rods, stem, pin)' },
		sheaves: { label: 'Pulley sheaves', types: [ 'uhmw', 'paint', 'powderCoat' ], default: { type: 'uhmw', color: '#26282b' } },
		stack: { label: 'Weight stack', types: [ 'powderCoat', 'paint', 'ceramicCoat' ], default: { type: 'powderCoat', color: '#1b1c1e' } },
		labels: { label: 'Plate labels', types: [ 'paint', 'powderCoat' ], default: { type: 'paint', color: '#e9e9e4' } },
		cable: { label: 'Cable', types: [ 'cable' ], default: { type: 'cable', color: '#1a1b1d' } },
		grips: { label: 'Grips', types: [ 'rubber', 'gripTape', 'vinyl' ], default: { type: 'rubber', color: '#1f2123' } },
		shroud: { label: 'Rear shroud', types: [ 'uhmw', 'paint', 'powderCoat' ], default: { type: 'uhmw', color: '#b9bdc0', roughness: 0.42 } },
	};

}

export function selDefaultFinish() {

	return {
		frame: { type: 'powderCoat', color: '#7d7c79', metalness: 0.35 },
		arm: { type: 'powderCoat', color: '#7d7c79', metalness: 0.35 },
		upholstery: { type: 'vinyl', color: '#17181a' },
		hardware: { type: 'zinc', color: '#c9d0d6' },
		metal: { type: 'chrome', color: '#e4e6e8' },
		rubber: { type: 'rubber', color: '#141516' },
		plastic: { type: 'uhmw', color: '#161618' },
		accent: { type: 'paint', color: '#b3121c' },
	};

}

export function selControls( workKey, workLabel ) {

	return [
		{ key: workKey, label: workLabel, type: 'range', min: 0, max: 1, step: 0.01, default: 0, live: 'set' + workKey[ 0 ].toUpperCase() + workKey.slice( 1 ), animate: 'rep' },
		{ key: 'selectedPlate', label: 'Pin (plates lifted)', type: 'int', min: 1, max: 15, step: 1, default: 6, live: 'setSelectedPlate' },
		{ key: 'seatHeight', label: 'Seat height', type: 'int', min: 1, max: 6, step: 1, default: 3, live: 'setSeatHeight' },
		{ key: 'addOn', label: 'Add-on weights (5 lb)', type: 'int', min: 0, max: 2, step: 1, default: 0, live: 'setAddOn' },
		{ key: 'units', label: 'Plate numbers', type: 'select', values: [ 'lb', 'kg' ], labels: [ 'lb', 'kg' ], default: 'lb' },
		{ key: 'shroud', label: 'Rear shroud', type: 'bool', default: true },
	];

}
