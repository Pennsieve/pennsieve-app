<script setup>
import { computed, ref, watch } from 'vue'
import { useStore } from 'vuex'
import { useGetToken } from '@/composables/useGetToken'
import { useSendXhr } from '@/mixins/request/request_composable'
import * as siteConfig from '@/site-config/site.json'
import IconRemove from '@/components/icons/IconRemove.vue'
import BfButton from '@/components/shared/bf-button/BfButton.vue'
import ApiKeyDetail from './APIKeys/ApiKeyDetail.vue'
import CreateApiKey from './APIKeys/CreateApiKey.vue'
import DeleteApiKey from './APIKeys/DeleteApiKey.vue'

const store = useStore()

const profile = computed(() => store.state.profile)
const workspaces = computed(() => store.state.organizations || [])
const selectedWorkspace = ref('')
const apiKeys = ref([])
const isLoadingKeys = ref(false)
let latestFetchRequestId = 0

async function switchOrgAndFetchKeys() {
  const fetchRequestId = ++latestFetchRequestId
  apiKeys.value = []
  isLoadingKeys.value = true

  // API keys are scoped to the active workspace, so switch before fetching
  const targetOrgId = selectedWorkspace.value
  if (profile.value?.preferredOrganization !== targetOrgId) {
    try {
      const token = await useGetToken()
      const switchOrgUrl = `${siteConfig.apiUrl}/session/switch-organization?organization_id=${targetOrgId}&api_key=${token}`
      const updatedProfile = await useSendXhr(switchOrgUrl, { method: 'PUT' })
      if (fetchRequestId !== latestFetchRequestId) return

      store.dispatch('updateProfile', updatedProfile)
    } catch (err) {
      console.error('Unable to select the organization:', err)
      if (fetchRequestId === latestFetchRequestId) {
        isLoadingKeys.value = false
        selectedWorkspace.value = profile.value?.preferredOrganization || ''
      }
      return
    }
  }
  await fetchAPIKeys(fetchRequestId)
}

async function fetchAPIKeys(fetchRequestId = ++latestFetchRequestId) {
  isLoadingKeys.value = true
  try {
    const token = await useGetToken()
    const apiKeysUrl = `${siteConfig.apiUrl}/token?api_key=${token}`
    const fetchedKeys = await useSendXhr(apiKeysUrl)
    if (fetchRequestId !== latestFetchRequestId) return

    apiKeys.value = Array.isArray(fetchedKeys) ? fetchedKeys : []
  } catch (error) {
    if (fetchRequestId !== latestFetchRequestId) return
    console.error('Failed to fetch API keys:', error)
    apiKeys.value = []
  } finally {
    if (fetchRequestId === latestFetchRequestId) {
      isLoadingKeys.value = false
    }
  }
}

const showCreateAPIKeyDialog = ref(false)
const showAPIKeyDetailsDialog = ref(false)
const showDeleteAPIKeyDialog = ref(false)

const apiKey = ref({})
function openCreateAPIKeyDialog() {
  showCreateAPIKeyDialog.value = true
}
function closeCreateAPIKeyDialog() {
  showCreateAPIKeyDialog.value = false
}

function onCreateAPIKey({ apiKey: createdKey }) {
  showCreateAPIKeyDialog.value = false
  apiKey.value = createdKey
  const { secret, ...createdKeyWithoutSecret } = createdKey
  apiKeys.value.push(createdKeyWithoutSecret)
  showAPIKeyDetailsDialog.value = true
}

function closeAPIKeyDetailsDialog() {
  apiKey.value = {}
  showAPIKeyDetailsDialog.value = false
}

function onDeleteAPIKey({ apiKey: deletedKey }) {
  showDeleteAPIKeyDialog.value = false
  apiKey.value = {}
  apiKeys.value = apiKeys.value.filter((existingKey) => existingKey.key !== deletedKey.key)
}

function openDeleteDialog(key) {
  apiKey.value = key
  showDeleteAPIKeyDialog.value = true
}

function closeDeleteAPIKeyDialog() {
  showDeleteAPIKeyDialog.value = false
  apiKey.value = {}
}

watch(
  () => profile.value?.preferredOrganization,
  (preferredOrgId) => {
    if (preferredOrgId && !selectedWorkspace.value) {
      selectedWorkspace.value = preferredOrgId
      fetchAPIKeys()
    }
  },
  { immediate: true }
)

</script>

<template>
  <div class="api-keys-container">
    <div>
      <h2> Create API keys </h2>
      <div class="info-section">
        <p>
          API Keys can be used to login to the Pennsieve platform programmatically.
          In contrast to standard login, API keys are only valid for a single
          workspace. You can associate multiple API keys with your profile.
        </p>
      </div>
        <div class="keys-section">
          <div>
            Workspace:
          </div>

          <el-select
            v-model="selectedWorkspace"
            placeholder="Select a workspace"
            size="large"
            style="width: 240px"
            @change="switchOrgAndFetchKeys"
          >
            <el-option
              v-for="item in workspaces"
              :key="item.organization?.name || item.name"
              :label="item.organization?.name || item.name"
              :value="item.organization?.id || item.id"
            />
          </el-select>

          <div
            class="result-section"
            element-loading-background="transparent"
            v-loading="isLoadingKeys"
          >
            <h3>
            </h3>
            <div
              v-for="keyItem in apiKeys"
              :key="keyItem.key"
              class="api-key-item"
            >
              <div>
                {{ keyItem.name }}
              </div>
              <div>
                <button
                  type="button"
                  :aria-label="`Delete API key ${keyItem.name}`"
                  @click="openDeleteDialog(keyItem)"
                >
                  <IconRemove :height="10" :width="10" color="black" />
                </button>
              </div>
            </div>
            <p
              v-if="!isLoadingKeys && selectedWorkspace && apiKeys.length === 0"
              class="empty-state"
            >
              No API keys for this workspace.
            </p>
          </div>


        </div>

      <bf-button @click="openCreateAPIKeyDialog">
        Create API Key
      </bf-button>

    </div>

    <create-api-key
      :dialog-visible = "showCreateAPIKeyDialog"
      :api-keys="apiKeys"
      @api-key-created = "onCreateAPIKey"
      @close = "closeCreateAPIKeyDialog"
    />

    <api-key-detail
      :dialog-visible = "showAPIKeyDetailsDialog"
      :api-key="apiKey"
      @close = "closeAPIKeyDetailsDialog"
    />

    <delete-api-key
      :dialog-visible = "showDeleteAPIKeyDialog"
      :api-key="apiKey"
      @api-key-deleted ="onDeleteAPIKey"
      @close = "closeDeleteAPIKeyDialog"
    />


  </div>




</template>

<style scoped lang="scss">
@use '../../../styles/_theme.scss';
@use '../../../styles/element/dialog';


.api-keys-container {
  margin: 0;
}

h3 {
  color: theme.$purple_3;
  margin-top: 24px;
  font-weight: 300;
  font-size: 16px;
}

h2 {
  font-weight: 300;
  font-size: 20px;
}

.result-section {
  max-width: 500px;
  min-height: 100px;
}
.keys-section {
  color: theme.$purple_2;
}

p {
  margin-bottom: 20px;
  font-weight: 300;
  font-size: 14px;
  color: theme.$gray_5;
  max-width: 500px;
}

.api-key-item {
  color: theme.$purple_2;
  margin: 4px 0;
  padding: 12px;
  border: 1px solid theme.$gray_2;
  max-width: 400px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

</style>