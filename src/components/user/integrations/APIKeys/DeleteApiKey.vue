<script setup>
import { ref } from 'vue'
import { useGetToken } from '@/composables/useGetToken'
import { useSendXhr, useHandleXhrError } from '@/mixins/request/request_composable'
import * as siteConfig from '@/site-config/site.json'
import BfButton from '@/components/shared/bf-button/BfButton.vue'

const emit = defineEmits(['close', 'api-key-deleted'])
const props = defineProps({
  apiKey: {
    type: Object,
    default: () => ({
      name: '',
      key: ''
    }),
  },
  dialogVisible: {
    type: Boolean,
    default: false
  }
})

const isDeleting = ref(false)

async function sendRequest() {
  const keyToDelete = props.apiKey?.key
  if (!keyToDelete || isDeleting.value) return

  isDeleting.value = true
  try {
    const token = await useGetToken()
    const url = `${siteConfig.apiUrl}/token/${encodeURIComponent(keyToDelete)}?api_key=${token}`
    await useSendXhr(url, { method: 'DELETE' })
    emit('api-key-deleted', { apiKey: props.apiKey, type: 'DELETED' })
  } catch (error) {
    useHandleXhrError(error)
  } finally {
    isDeleting.value = false
  }
}

function closeDialog() {
  emit('close')
}
</script>

<template>
  <el-dialog
    :model-value="dialogVisible"
    title="Delete API key?"
    width="480px"
    append-to-body
    class="delete-api-key-dialog"
    @close="closeDialog"
  >
    <div class="dialog-body">
      <p class="dialog-text">
        Scripts and tools using <strong>{{ apiKey.name }}</strong> will no longer be able
        to access this workspace. This can't be undone.
      </p>
      <code class="key-value">{{ apiKey.key }}</code>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <bf-button
          class="secondary"
          @click="closeDialog"
        >
          Cancel
        </bf-button>
        <bf-button
          class="red"
          :processing="isDeleting"
          :disabled="isDeleting"
          @click="sendRequest"
        >
          Delete key
        </bf-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
@use '../../../../styles/theme';

.dialog-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dialog-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: theme.$gray_6;
}

.key-value {
  display: block;
  padding: 10px 12px;
  border: 1px solid theme.$gray_2;
  border-radius: 4px;
  background: theme.$gray_1;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: theme.$gray_5;
  word-break: break-all;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
