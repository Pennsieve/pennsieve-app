<script setup>
import { ref, watch } from 'vue'
import BfButton from '@/components/shared/bf-button/BfButton.vue'
import IconCopyDocument from '@/components/icons/IconCopyDocument.vue'
import IconCheck from '@/components/icons/IconCheck.vue'

const props = defineProps({
  dialogVisible: {
    type: Boolean,
    default: false
  },
  apiKey: {
    type: Object,
    default: () => ({
      name: '',
      key: '',
      secret: '',
    }),
  },
})
const emit = defineEmits(['close'])

// Which field ('key' | 'secret') was last copied, and whether it failed
const copiedField = ref('')
const copyFailedField = ref('')
let copyResetTimer = null

async function copyToClipboard(fieldName) {
  clearTimeout(copyResetTimer)
  copiedField.value = ''
  copyFailedField.value = ''
  try {
    await navigator.clipboard.writeText(props.apiKey[fieldName])
    copiedField.value = fieldName
  } catch {
    copyFailedField.value = fieldName
  }
  copyResetTimer = setTimeout(() => {
    copiedField.value = ''
    copyFailedField.value = ''
  }, 2000)
}

function copyButtonLabel(fieldName, fieldLabel) {
  if (copiedField.value === fieldName) return `${fieldLabel} copied`
  if (copyFailedField.value === fieldName) return `Unable to copy ${fieldLabel}`
  return `Copy ${fieldLabel}`
}

watch(() => props.dialogVisible, (isVisible) => {
  if (!isVisible) {
    clearTimeout(copyResetTimer)
    copiedField.value = ''
    copyFailedField.value = ''
  }
})

function closeDialog() {
  emit('close')
}
</script>

<template>
  <el-dialog
    :model-value="dialogVisible"
    title="API key created"
    width="560px"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="api-key-detail-dialog"
    @close="closeDialog"
  >
    <div class="dialog-body">
      <div class="secret-warning">
        Copy your secret now and store it somewhere safe. You won't be able to see it
        again after you close this window.
      </div>

      <div
        v-for="field in [
          { name: 'key', label: 'API key' },
          { name: 'secret', label: 'API secret' },
        ]"
        :key="field.name"
        class="credential-field"
      >
        <span class="credential-label">{{ field.label }}</span>
        <div
          class="credential-row"
          :class="{ 'has-error': copyFailedField === field.name }"
        >
          <code class="credential-value">{{ apiKey[field.name] }}</code>
          <el-tooltip
            :content="copyButtonLabel(field.name, field.label)"
            placement="top"
            :hide-after="0"
          >
            <button
              type="button"
              class="copy-button"
              :class="{ 'is-copied': copiedField === field.name }"
              :aria-label="copyButtonLabel(field.name, field.label)"
              @click="copyToClipboard(field.name)"
            >
              <IconCheck
                v-if="copiedField === field.name"
                :width="16"
                :height="16"
                color="currentColor"
              />
              <IconCopyDocument
                v-else
                :width="16"
                :height="16"
                color="currentColor"
              />
            </button>
          </el-tooltip>
        </div>
        <span
          v-if="copyFailedField === field.name"
          class="copy-error"
        >
          Couldn't copy to the clipboard. Select the text and copy it manually.
        </span>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <bf-button @click="closeDialog">
          Done
        </bf-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
@use '../../../../styles/theme';

.dialog-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 8px;
}

.secret-warning {
  padding: 12px 14px;
  border: 1px solid theme.$orange_1;
  border-radius: 4px;
  background: theme.$orange_tint;
  font-size: 13px;
  line-height: 1.5;
  color: theme.$gray_6;
}

.credential-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.credential-label {
  font-size: 13px;
  font-weight: 500;
  color: theme.$gray_6;
}

// One bordered field holding the value and its copy button
.credential-row {
  display: flex;
  align-items: center;
  border: 1px solid theme.$gray_2;
  border-radius: 4px;
  background: theme.$gray_1;

  &.has-error {
    border-color: theme.$red_2;
  }
}

.credential-value {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: theme.$gray_6;
  word-break: break-all;
  user-select: all;
}

.copy-button {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-right: 4px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: theme.$gray_4;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: theme.$gray_2;
    color: theme.$gray_6;
  }

  &.is-copied {
    color: theme.$green_2;
  }
}

.copy-error {
  font-size: 12px;
  color: theme.$red_2;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
