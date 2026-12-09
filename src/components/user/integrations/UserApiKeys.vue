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

const selectedWorkspaceName = computed(() => {
  const matchingWorkspace = workspaces.value.find(
    (workspaceItem) => workspaceItem.organization.id === selectedWorkspace.value
  )
  return matchingWorkspace?.organization.name || ''
})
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
    <header class="page-header">
      <h2>API Keys</h2>
      <p class="description">
        API keys let you log in to the Pennsieve platform programmatically.
        Unlike standard login, an API key is only valid for a single workspace.
        You can associate multiple API keys with your profile.
      </p>
    </header>

    <div class="toolbar">
      <div class="workspace-field">
        <label for="api-key-workspace-select">Workspace</label>
        <el-select
          id="api-key-workspace-select"
          v-model="selectedWorkspace"
          placeholder="Select a workspace"
          size="large"
          class="workspace-select"
          @change="switchOrgAndFetchKeys"
        >
          <el-option
            v-for="item in workspaces"
            :key="item.organization.id"
            :label="item.organization.name"
            :value="item.organization.id"
          />
        </el-select>
      </div>

      <bf-button
        :disabled="!selectedWorkspace || isLoadingKeys"
        @click="openCreateAPIKeyDialog"
      >
        Create API Key
      </bf-button>
    </div>

    <section
      class="keys-card"
      element-loading-background="rgba(255, 255, 255, 0.6)"
      v-loading="isLoadingKeys"
    >
      <div class="keys-card-header">
        <span class="keys-card-title">
          Keys<template v-if="selectedWorkspaceName"> in {{ selectedWorkspaceName }}</template>
        </span>
        <span v-if="apiKeys.length" class="keys-count">{{ apiKeys.length }}</span>
      </div>

      <ul v-if="apiKeys.length" class="keys-list">
        <li
          v-for="keyItem in apiKeys"
          :key="keyItem.key"
          class="api-key-item"
        >
          <div class="api-key-info">
            <span class="api-key-name">{{ keyItem.name }}</span>
            <code class="api-key-value">{{ keyItem.key }}</code>
          </div>
          <button
            type="button"
            class="delete-button"
            :aria-label="`Delete API key ${keyItem.name}`"
            @click="openDeleteDialog(keyItem)"
          >
            <IconRemove :height="10" :width="10" />
          </button>
        </li>
      </ul>

      <div
        v-else-if="!isLoadingKeys"
        class="empty-state"
      >
        <p class="empty-title">No API keys yet</p>
        <p class="empty-hint">
          Create a key to access this workspace from scripts, the Pennsieve agent, or client libraries.
        </p>
      </div>
    </section>

    <create-api-key
      :dialog-visible="showCreateAPIKeyDialog"
      :api-keys="apiKeys"
      @api-key-created="onCreateAPIKey"
      @close="closeCreateAPIKeyDialog"
    />

    <api-key-detail
      :dialog-visible="showAPIKeyDetailsDialog"
      :api-key="apiKey"
      @close="closeAPIKeyDetailsDialog"
    />

    <delete-api-key
      :dialog-visible="showDeleteAPIKeyDialog"
      :api-key="apiKey"
      @api-key-deleted="onDeleteAPIKey"
      @close="closeDeleteAPIKeyDialog"
    />
  </div>
</template>

<style scoped lang="scss">
@use '../../../styles/_theme.scss';
@use '../../../styles/element/dialog';

.api-keys-container {
  max-width: 720px;
  color: theme.$gray_5;
}

.page-header {
  margin-bottom: 32px;

  h2 {
    margin: 0 0 8px;
    font-size: 20px;
    font-weight: 500;
    color: theme.$purple_3;
  }

  .description {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    font-weight: 400;
    color: theme.$gray_5;
  }
}

.toolbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.workspace-field {
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    font-size: 13px;
    font-weight: 500;
    color: theme.$gray_6;
  }

  .workspace-select {
    width: 280px;
  }
}

.keys-card {
  border: 1px solid theme.$gray_2;
  border-radius: 6px;
  background: #fff;
  min-height: 120px;
  overflow: hidden;
}

.keys-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: theme.$gray_1;
  border-bottom: 1px solid theme.$gray_2;
}

.keys-card-title {
  font-size: 13px;
  font-weight: 500;
  color: theme.$gray_6;
}

.keys-count {
  font-size: 12px;
  line-height: 1;
  padding: 3px 8px;
  border-radius: 10px;
  background: theme.$purple_tint;
  color: theme.$purple_3;
}

.keys-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.api-key-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;

  & + & {
    border-top: 1px solid theme.$gray_2;
  }

  &:hover {
    background: theme.$gray_1;
  }
}

.api-key-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.api-key-name {
  font-size: 14px;
  font-weight: 500;
  color: theme.$purple_3;
}

.api-key-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: theme.$gray_4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-button {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: theme.$gray_4;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    border-color: theme.$gray_3;
    background: #fff;
    color: theme.$gray_6;
  }
}

.empty-state {
  padding: 32px 16px;
  text-align: center;

  .empty-title {
    margin: 0 0 4px;
    font-size: 14px;
    font-weight: 500;
    color: theme.$gray_6;
  }

  .empty-hint {
    margin: 0 auto;
    max-width: 420px;
    font-size: 13px;
    line-height: 1.5;
    color: theme.$gray_4;
  }
}
</style>
