<template>
	<div class="frontify-image-selector">
		<v-menu attached :disabled="disabled" :close-on-content-click="true">
			<template #activator="{ active, activate }">
				<v-input
					v-model="searchQuery"
					:disabled="disabled"
					:placeholder="placeholder"
					:class="{ 'has-value': value }"
					:nullable="false"
					@focus="activate"
					@update:model-value="onInput"
				>
					<template #append>
						<v-icon v-if="value !== null" clickable name="close" @click="setDropdown(null)" />
						<v-icon
							v-else
							clickable
							name="expand_more"
							class="open-indicator"
							:class="{ open: active }"
							@click="activate"
						/>
					</template>
				</v-input>
			</template>

			<div class="content" :class="width">
				<v-list class="list">
					<v-list-item :disabled="value === null" @click="$emit('input', null)">
						<v-list-item-content>Deselect</v-list-item-content>
						<v-list-item-icon>
							<v-icon name="close" />
						</v-list-item-icon>
					</v-list-item>
					<v-divider />

					<v-list-item
						v-for="(item, index) in images"
						:key="item['previewUrl'] + index"
						:active="value === item['previewUrl']"
						:disabled="disabled"
						@click="setDropdown(item)"
					>
						<v-list-item-content>
							<span class="item-text">{{ item.title }}</span>
						</v-list-item-content>
					</v-list-item>
				</v-list>
			</div>
		</v-menu>
		<v-button @click="openFrontifyFinder">
		Select Image from Frontify
		</v-button>

		<!-- <div v-if="selectedImage">
		<img :src="`/proxy-image?url=${encodeURIComponent(croppedImage || selectedImage)}`" class="preview" />
		<button @click="cropImage">Crop Image</button>
		</div> -->
	</div>
</template>

<script lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useApi, useStores } from '@directus/extensions-sdk';
import { create } from '@frontify/frontify-finder';


const RMB_LIBRARY_ID = 'eyJpZGVudGlmaWVyIjo1MiwidHlwZSI6InByb2plY3QifQ==';


interface IFrontifyItem {
	id: string;
	title: string;
	previewUrl: string;
}

export default {
	props: {
		disabled: {
			type: Boolean,
			default: false,
		},
		collection: {
			type: String,
			required: true,
		},
		field: {
			type: String,
			required: true,
		},
		value: {
			type: [String, Number],
			default: null,
		},
		placeholder: {
			type: String,
			default: 'Select an item',
		},
		template: {
			type: String,
			default: 'name',
		},
		width: {
			type: String,
			required: true,
		},
		filter: {
			type: Object,
			default: null,
		},
	},
	emits: ['input'],
	setup(props, { emit }) {
		const api = useApi();
		const { useCollectionsStore, useRelationsStore, useFieldsStore } = useStores();
		const collectionsStore = useCollectionsStore();
		const relationsStore = useRelationsStore();
		const fieldsStore = useFieldsStore();
		const { relatedCollection } = useRelation();
		const displayField = props.template.replace('{{','').replace('}}','');

		// const primaryKey = fieldsStore.getPrimaryKeyFieldForCollection(relatedCollection.value.collection);
		// let awaitingSearch = false;
		const results = ref([]);
		const searchQuery = ref('');
		const selectedImage = ref(null);
		const croppedImage = ref('');

		const images = ref<{id: string, title: string, previewUrl: string}[]>([]);

async function fetchFrontifyAssets(libraryId = RMB_LIBRARY_ID) {
	console.log(`Fetching assets from Frontify (Library ID: ${libraryId})...`);

	const query = `
		query {
			library(id: "${libraryId}") {
				assets {
					items {
						id
						title
						... on Image { previewUrl }
						... on Video { previewUrl }
						... on Document { previewUrl }
						... on Audio { previewUrl }
						... on File { previewUrl }
					}
				}
			}
		}`;

	try {
		const response = await api.post(
			'/proxy-image/graphql', // <--- POST to your Directus backend proxy
			{ query },              // Same GraphQL query
			{
				headers: {
					"Content-Type": "application/json",
				},
			}
		);

		if (response.data.errors) {
			console.error("GraphQL API Error:", response.data.errors);
			return [];
		}

		console.log("Assets fetched successfully!");

		return response.data?.data?.library?.assets?.items.map((asset: any) => ({
			id: asset.id,
			title: asset.title,
			previewUrl: asset.previewUrl || "",
		})) || [];

	} catch (error) {
		console.error("Error fetching assets from Frontify:", error);
		return [];
	}
}

async function openFrontifyFinder() {
	const clientId = '"client-dizw6ogt682krw33';
	const projectId = '07df122f-de06-4e04-8d27-1e45e0980646';
	const domain = 'https://firstrand.frontify.com';

	try {
		const finder = (await create({
			clientId,
			domain,
		})) as any; 

		await finder.open({
			mode: 'select',
			projectId, 
			selection: (selection: any) => {
				console.log("Selected from Frontify Finder:", selection);
				if (selection.length > 0) {
					const selectedAsset = selection[0];
					setDropdown(selectedAsset); 
				}
			},
		});
	} catch (error) {
		console.error("Failed to open Frontify Finder:", error);
	}
}


		
		onMounted(async () => {
			const fetchedImages = await fetchFrontifyAssets();
			console.log("Fetched images:", fetchedImages);
			images.value = fetchedImages || [];
		});



		return { images, searchQuery, setDropdown, cropImage, selectedImage, croppedImage, openFrontifyFinder };

		async function cropImage () {
			if (!selectedImage.value) return;

			// Example cropping parameters (adjust as needed)
			const cropParams = "resize=800&crop=800,400";

			// Apply cropping via URL parameters
			if(selectedImage.value) {
				croppedImage.value = `${selectedImage.value}?${cropParams}`;
			}
		};

		function setDropdown(item:any) {
			selectedImage.value = item.previewUrl || '';
			emit('input', item['id']);
		}
		
		function useRelation() {
			const relation = computed(() => {
				return relationsStore.getRelationsForField(props.collection, props.field)?.[0];
			});

			const relatedCollection = computed(() => {
				if (!relation.value?.related_collection) return null;
				return collectionsStore.getCollection(relation.value.related_collection);
			});

			return { relatedCollection };
		}
	},
};
</script>

<style scoped>
.frontify-image-selector {
  display: flex;
  flex-direction: column;
}
.preview {
  margin-top: 10px;
  max-width: 100%;
  height: auto;
}
</style>