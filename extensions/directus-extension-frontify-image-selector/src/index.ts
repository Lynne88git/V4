import { defineInterface } from '@directus/extensions-sdk';
import InterfaceComponent from './interface.vue';

export default defineInterface({
	id: 'frontify-image-selector',
	name: 'Frontify Image Selector',
	icon: 'box',
	description: 'This is my custom interface!',
	component: InterfaceComponent,
	types: [ 'string' ],
	group: 'selection',
	// relational: true,
	// recommendedDisplays: ['related-values'],
	// localTypes: ['m2o'],
	options: ({ relations }) => {
		const collection = relations.m2o?.related_collection;
		return [
			{
				field: 'template',
				name: 'Field to Show',
				meta: {
					interface: 'system-display-template',
					options: {
						collectionName: collection,
					},
					width: 'half',
				},
			},
			{
				field: 'placeholder',
				type: 'string',
				name: 'Placeholder',
				meta: {
					interface: 'input',
					width: 'half',
					options: {
						placeholder: 'Enter a placeholder',
					},
				},
			},
		];
	},
});
