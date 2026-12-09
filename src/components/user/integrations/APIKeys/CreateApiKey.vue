<script setup>
import { ref, watch, nextTick } from 'vue'
import { useGetToken } from '@/composables/useGetToken'
import { useSendXhr, useHandleXhrError } from '@/mixins/request/request_composable'
import * as siteConfig from '@/site-config/site.json'
import BfButton from '@/components/shared/bf-button/BfButton.vue'

const props = defineProps({
  dialogVisible: {
    type: Boolean,
    default: false
  },
  apiKeys: {
    type: Array,
    default: () => [],
  },
})
const emit = defineEmits(['close', 'api-key-created'])

const ruleForm = ref({
  apiKeyName: ''
})

function isNameTaken(candidateName) {
  const normalizedCandidate = candidateName.trim().toLowerCase()
  return props.apiKeys.some(
    (existingKey) => (existingKey.name || '').trim().toLowerCase() === normalizedCandidate
  )
}

const rules = {
  apiKeyName: [
    {
      validator: (rule, value, callback) => {
        if (!value || !value.trim()) {
          return callback(new Error('Enter a name for the API key'))
        }
        if (isNameTaken(value)) {
          return callback(new Error('An API key with this name already exists'))
        }
        callback()
      },
      trigger: 'submit'
    },
  ]
}

const apiKeyFormRef = ref(null)
const apiKeyNameInputRef = ref(null)
const isCreating = ref(false)

function onFormSubmit() {
  if (isCreating.value) return
  apiKeyFormRef.value.validate((isValid) => {
    if (isValid) sendRequest()
  })
}

// Reset the form each time the dialog opens so stale input/errors don't linger
watch(() => props.dialogVisible, async (isVisible) => {
  if (isVisible) {
    ruleForm.value.apiKeyName = ''
    apiKeyFormRef.value?.clearValidate()
    await nextTick()
    apiKeyNameInputRef.value?.focus()
  }
})

async function sendRequest() {
  isCreating.value = true
  try {
    const token = await useGetToken()
    const url = `${siteConfig.apiUrl}/token?api_key=${token}`
    const response = await useSendXhr(url, {
      method: 'POST',
      body: {
        name: ruleForm.value.apiKeyName.trim()
      }
    })

    ruleForm.value.apiKeyName = ''
    emit('api-key-created', { apiKey: response, type: 'CREATED' })
  } catch (err) {
    useHandleXhrError(err)
  } finally {
    isCreating.value = false
  }
}

function closeDialog() {
  emit('close')
}
</script>

<template>
  <el-dialog
    :model-value="dialogVisible"
    title="Create API key"
    width="480px"
    append-to-body
    class="create-api-key-dialog"
    @close="closeDialog"
  >
    <el-form
      ref="apiKeyFormRef"
      :model="ruleForm"
      :rules="rules"
      label-position="top"
      class="create-form"
      @submit.prevent="onFormSubmit"
    >
      <el-form-item
        label="Name"
        prop="apiKeyName"
      >
        <el-input
          ref="apiKeyNameInputRef"
          v-model="ruleForm.apiKeyName"
          placeholder="e.g. laptop or analysis-pipeline"
          maxlength="255"
        />
        <p class="field-hint">
          Pick a name that tells you where the key is used. Names must be unique.
        </p>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <bf-button
          class="secondary"
          @click="closeDialog"
        >
          Cancel
        </bf-button>
        <bf-button
          :processing="isCreating"
          :disabled="isCreating"
          @click="onFormSubmit"
        >
          Create key
        </bf-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
@use '../../../../styles/theme';

.create-form :deep(.el-form-item) {
  margin-bottom: 0;
}

// Render the validation error in normal flow, in place of the hint
.create-form :deep(.el-form-item__error) {
  position: static;
  padding-top: 6px;
  font-size: 13px;
  line-height: 1.5;
}

.create-form :deep(.el-form-item.is-error) .field-hint {
  display: none;
}

.create-form :deep(.el-form-item__label) {
  font-size: 13px;
  font-weight: 500;
  color: theme.$gray_6;
}

.field-hint {
  width: 100%;
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: theme.$gray_4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
