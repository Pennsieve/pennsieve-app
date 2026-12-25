<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import { useGetToken } from '@/composables/useGetToken'
import { useComputeResourcesStore } from '@/stores/computeResourcesStore'
import * as siteConfig from '@/site-config/site.json'
import BfButton from '@/components/shared/bf-button/BfButton.vue'
import BfDialogHeader from '@/components/shared/bf-dialog-header/BfDialogHeader.vue'
import DialogBody from '@/components/shared/dialog-body/DialogBody.vue'
import IconInfo from '@/components/icons/IconInfo.vue'
import ConnectAwsAccountDialog from '@/components/user/integrations/ConnectAwsAccountDialog.vue'
import { regionLabel, regionChoices, regionFormValue, regionCreateField, applyRegionLimits } from './computeNodeHelpers'

const props = defineProps({
  dialogVisible: Boolean,
  // A personal node, created from My Workspace: on one of the user's own
  // accounts, with no organization.
  personal: Boolean,
  // An account to start on (one just connected), by its uuid.
  initialAccount: { type: String, default: '' }
})

const emit = defineEmits(['close'])

const store = useStore()
const computeResourcesStore = useComputeResourcesStore()
const computeNodeForm = ref(null)
const isLoading = ref(false)
const computeResourceAccounts = ref([])
const isLoadingAccounts = ref(false)

// Step state
const currentStep = ref(1)
const showAdvancedSettings = ref(false)
const steps = [
  { title: 'Basics' },
  { title: 'Infrastructure' },
  { title: 'AI Access' },
  { title: 'Capabilities' }
]

// Form data
const computeNode = ref({
  name: '',
  description: '',
  account: null,
  provisionerImage: computeResourcesStore.DEFAULT_PROVISIONER_IMAGE,
  deploymentMode: 'basic',
  enableLLMAccess: false,
  llmBaaAcknowledged: false,
  enableGpu: false,
  maxGpuInstances: 2,
  gpuTier: 'small',
  enableInteractive: false,
  maxInteractiveSessions: 2,
  region: ''
})

// The regions the node can be put in: empty unless the platform offers more
// than its own, and then the select is shown, starting on the platform's.
// The form keeps a region only for one outside the platform's (''), so a
// choice, once made, is sent whatever a later fetch does to the list.
const regions = computed(() => {
  const choices = regionChoices(computeResourcesStore.computeNodeRegions)
  const chosen = computeNode.value.region
  return chosen && !choices.includes(chosen) ? [...choices, chosen] : choices
})
const selectedRegion = computed(() => computeNode.value.region || regions.value[0] || '')
const outsideHome = computed(() => !!computeNode.value.region)
// Outside the platform's region a node can't yet be compliant, have LLM
// access, or have notebooks in secure mode: what is chosen and no longer
// possible is put back.
const notebooksUnavailable = computed(() => outsideHome.value && computeNode.value.deploymentMode === 'secure')
watch(computeNode, (form) => {
  const limited = applyRegionLimits(form)
  if (limited !== form) computeNode.value = limited
}, { deep: true })

// New nodes are always pinned to the newest released provisioner tag (never a
// floating "latest"). The version comes from the compute-nodes list; when it is
// unknown here the tag is omitted and the backend resolves the current release.
const latestProvisionerVersion = computed(() =>
  computeResourcesStore.getLatestProvisionerVersion(
    computeNode.value.provisionerImage.trim() || computeResourcesStore.DEFAULT_PROVISIONER_IMAGE
  )
)

// GPU tiers from API
const gpuTiers = ref([])
const isLoadingGpuTiers = ref(false)

// Whether BAA acknowledgement is required (secure or compliant + LLM enabled)
const requiresBaaAck = computed(() => {
  return computeNode.value.enableLLMAccess &&
    ['secure', 'compliant'].includes(computeNode.value.deploymentMode)
})

// Whether the LLM section is valid
const llmValid = computed(() => {
  if (!computeNode.value.enableLLMAccess) return true
  if (requiresBaaAck.value) return computeNode.value.llmBaaAcknowledged
  return true
})

// Step navigation computed
const proceedText = computed(() => {
  return currentStep.value === 4 ? 'Create Compute Node' : 'Next'
})

const stepBackText = computed(() => {
  return currentStep.value > 1 ? 'Back' : 'Cancel'
})

// Validation rules
const rules = {
  name: [
    { required: true, message: 'Please input a name', trigger: 'blur' },
    {
      min: 3,
      max: 50,
      message: 'Name should be between 3 and 50 characters',
      trigger: 'blur'
    }
  ],
  description: [
    { required: true, message: 'Please input a description', trigger: 'blur' },
    { min: 10, message: 'Description should be at least 10 characters', trigger: 'blur' }
  ],
  account: [
    { required: true, message: 'Please select a compute resource account', trigger: 'change' }
  ]
}

// Computed
const currentOrganization = computed(() => store.getters.activeOrganization?.organization)
const hasComputeResources = computed(() => computeResourceAccounts.value.length > 0)

// Step validation
const validateStep1 = () => {
  return new Promise((resolve) => {
    if (!computeNodeForm.value) {
      resolve(false)
      return
    }
    computeNodeForm.value.validate((valid) => {
      resolve(valid)
    })
  })
}

const validateStep2 = () => {
  return computeNode.value.provisionerImage.trim() !== ''
}

// Step navigation
const advanceStep = async (direction) => {
  if (direction === 1) {
    if (currentStep.value === 1) {
      const valid = await validateStep1()
      if (!valid) return
    }
    if (currentStep.value === 2) {
      if (!validateStep2()) {
        ElMessage.warning('Provisioner image is required.')
        return
      }
    }
    if (currentStep.value === 3) {
      if (!llmValid.value) return
    }
    if (currentStep.value === 4) {
      await handleCreateComputeNode()
      return
    }
    currentStep.value += 1
  } else {
    if (currentStep.value === 1) {
      closeDialog()
    } else {
      currentStep.value -= 1
    }
  }
}

// Format account for display in dropdown
const formatAccountForDisplay = (account) => {
  if (!account) return ''

  const accountId = account.accountId || ''
  const accountType = account.accountType || ''
  const name = account.name || ''

  // Use name if available, otherwise fall back to account type
  const displayName = name || `${getAccountTypeLabel(accountType)} Account`

  // Format AWS account ID with dashes
  const formattedId = formatAccountId(accountId)

  // Return a comprehensive label that shows both name and account ID
  return `${displayName} (${formattedId} - ${accountType})`
}

// Get the display name for a compute resource
const getResourceDisplayName = (account) => {
  if (!account) return 'Unknown Resource'
  return account.name || `${getAccountTypeLabel(account.accountType)} Account`
}

// Get account type display name
const getAccountTypeLabel = (type) => {
  switch (type) {
    case 'AWS': return 'Amazon Web Services'
    case 'GCP': return 'Google Cloud Platform'
    case 'AZURE': return 'Microsoft Azure'
    default: return type || 'Unknown'
  }
}

// Format account ID for display
const formatAccountId = (accountId) => {
  if (!accountId) return ''

  // Format AWS account ID with dashes for better readability
  if (accountId.length === 12) {
    return `${accountId.slice(0, 4)}-${accountId.slice(4, 8)}-${accountId.slice(8)}`
  }

  return accountId
}

// Fetch compute resource accounts
const fetchComputeResourceAccounts = async () => {
  isLoadingAccounts.value = true
  try {
    if (props.personal) {
      // Only the account's owner may create a node outside a workspace
      computeResourceAccounts.value = await computeResourcesStore.fetchComputeAccounts() || []
      preselectAccount()
      return
    }

    const token = await useGetToken()
    const orgId = currentOrganization.value?.id

    if (!orgId) {
      console.error('No organization ID found')
      return
    }

    const url = `${siteConfig.api2Url}/compute/resources/accounts?organization_id=${orgId}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.ok) {
      const data = await response.json()
      computeResourceAccounts.value = data || []
    } else {
      console.error('Failed to fetch compute resource accounts:', response.status, response.statusText)
      computeResourceAccounts.value = []
    }
  } catch (error) {
    console.error('Failed to fetch compute resource accounts:', error)
    computeResourceAccounts.value = []
  } finally {
    isLoadingAccounts.value = false
  }
}

// Fetch GPU tiers
const fetchGpuTiers = async () => {
  isLoadingGpuTiers.value = true
  try {
    const token = await useGetToken()
    const orgId = currentOrganization.value?.id
    const url = props.personal
      ? `${siteConfig.api2Url}/compute/resources/gpu-tiers`
      : `${siteConfig.api2Url}/compute/resources/gpu-tiers?organization_id=${orgId}`
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    if (response.ok) {
      gpuTiers.value = await response.json()
    } else {
      console.error('Failed to fetch GPU tiers:', response.status)
      gpuTiers.value = []
    }
  } catch (error) {
    console.error('Failed to fetch GPU tiers:', error)
    gpuTiers.value = []
  } finally {
    isLoadingGpuTiers.value = false
  }
}

// Create compute node
const createComputeNode = async (nodeData) => {
  const token = await useGetToken()
  const orgId = currentOrganization.value?.id

  if (!props.personal && !orgId) {
    throw new Error('No organization ID found')
  }

  const url = `${siteConfig.api2Url}/compute/resources/compute-nodes`

  // A personal node names no organization, which makes it organization-independent
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(props.personal ? nodeData : { ...nodeData, organizationId: orgId })
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || `Failed to create compute node: ${response.status}`)
  }

  return response.json()
}

// Handle dialog close
const closeDialog = () => {
  currentStep.value = 1
  showAdvancedSettings.value = false
  computeNode.value = {
    name: '',
    description: '',
    account: null,
    provisionerImage: computeResourcesStore.DEFAULT_PROVISIONER_IMAGE,
    deploymentMode: 'basic',
    enableLLMAccess: false,
    llmBaaAcknowledged: false,
    enableGpu: false,
    maxGpuInstances: 2,
    gpuTier: 'small',
    enableInteractive: false,
    maxInteractiveSessions: 2,
    region: ''
  }
  emit('close', false)
  if (computeNodeForm.value) {
    computeNodeForm.value.clearValidate()
  }
}

// Handle compute node creation
const handleCreateComputeNode = async () => {
  isLoading.value = true

  try {
    const formattedComputeNode = {
      name: computeNode.value.name.trim(),
      description: computeNode.value.description.trim(),
      accountId: computeNode.value.account,
      provisionerImage: computeNode.value.provisionerImage.trim(),
      ...(latestProvisionerVersion.value ? { provisionerImageTag: latestProvisionerVersion.value } : {}),
      deploymentMode: computeNode.value.deploymentMode,
      enableLLMAccess: computeNode.value.enableLLMAccess,
      llmBaaAcknowledged: computeNode.value.llmBaaAcknowledged,
      maxGpuInstances: computeNode.value.enableGpu ? computeNode.value.maxGpuInstances : 0,
      gpuTier: computeNode.value.enableGpu ? computeNode.value.gpuTier : 'small',
      maxInteractiveSessions: computeNode.value.enableInteractive ? computeNode.value.maxInteractiveSessions : 0,
      ...regionCreateField(computeNode.value.region)
    }

    await createComputeNode(formattedComputeNode)

    ElMessage.success({
      message: 'Compute node creation initiated successfully. This process may take several minutes to complete.',
      duration: 8000
    })

    closeDialog()
  } catch (error) {
    console.error('Failed to create compute node:', error)
    ElMessage.error({
      message: error.message || 'Failed to create compute node. Please try again.',
      duration: 6000
    })
  } finally {
    isLoading.value = false
  }
}

// Cached; populates latestVersion on the listed nodes if the list wasn't loaded yet
const fetchLatestProvisionerVersion = () => {
  if (props.personal) {
    computeResourcesStore.fetchUserOwnedComputeNodes().catch(() => {})
    return
  }
  const orgId = currentOrganization.value?.id
  if (!orgId) return
  computeResourcesStore.fetchComputeNodes(orgId).catch(() => {})
}

// Start on the account asked for (one just connected), if it's offered.
function preselectAccount(uuid = props.initialAccount) {
  if (uuid && computeResourceAccounts.value.some((a) => a.uuid === uuid)) {
    computeNode.value.account = uuid
  }
}

// No account yet: connect one here, then carry on with it.
const connectVisible = ref(false)
async function onAccountConnected(created) {
  await fetchComputeResourceAccounts()
  preselectAccount(created?.uuid)
}

// Watch for dialog visibility to fetch accounts
watch(() => props.dialogVisible, (newValue) => {
  if (newValue) {
    fetchComputeResourceAccounts()
    fetchGpuTiers()
    fetchLatestProvisionerVersion()
  }
})

onMounted(() => {
  if (props.dialogVisible) {
    fetchComputeResourceAccounts()
    fetchGpuTiers()
    fetchLatestProvisionerVersion()
  }
})
</script>

<template>
  <el-dialog
    :model-value="dialogVisible"
    @update:model-value="$emit('close', false)"
    class="create-compute-node-dialog"
    @close="closeDialog"
    width="680px"
    :close-on-click-modal="false"
  >
    <template #header>
      <bf-dialog-header title="Create Compute Node" />
    </template>

    <dialog-body>
      <!-- Step Indicator -->
      <div class="step-indicator">
        <div
          v-for="(step, index) in steps"
          :key="index"
          class="step-item"
          :class="{
            active: currentStep === index + 1,
            completed: currentStep > index + 1,
          }"
        >
          <div class="step-number">
            <span v-if="currentStep > index + 1" class="check-icon">&#10003;</span>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <div class="step-label">{{ step.title }}</div>
        </div>
      </div>

      <!-- Step 1: Basics -->
      <div v-show="currentStep === 1" class="step-panel">
        <!-- Information Section -->
        <div class="info-section">
          <div class="info-card">
            <div class="info-header">
              <IconInfo :width="20" :height="20" />
              <h3>About Compute Nodes</h3>
            </div>
            <p>
              Compute nodes are computational resources that process and analyze your Pennsieve data within your cloud accounts.
              Each node is associated with a specific compute resource account and can run analysis workflows on your datasets.
            </p>
            <div class="creation-info">
              <div class="timing-notice">
                <strong>⏱️ Creation Time:</strong>
                Setting up your compute node typically takes 3-5 minutes.
              </div>
            </div>
          </div>
        </div>

        <!-- Form Section -->
        <div class="form-section">
          <el-form
            :model="computeNode"
            :rules="rules"
            ref="computeNodeForm"
            label-position="top"
            @submit.native.prevent
          >
            <el-form-item prop="name">
              <template #label>
                <span class="field-label">Name</span>
                <span class="label-helper">required</span>
              </template>
              <el-input
                v-model="computeNode.name"
                placeholder="e.g., my-analysis-node"
                :disabled="isLoading"
                maxlength="50"
                show-word-limit
              />
              <div class="field-help">
                Choose a descriptive name for your compute node.
              </div>
            </el-form-item>

            <el-form-item prop="description">
              <template #label>
                <span class="field-label">Description</span>
                <span class="label-helper">required</span>
              </template>
              <el-input
                v-model="computeNode.description"
                type="textarea"
                :rows="3"
                maxlength="255"
                show-word-limit
                placeholder="Describe the purpose and use case for this compute node..."
                :disabled="isLoading"
              />
              <div class="field-help">
                Provide a clear description of how you plan to use this compute node.
              </div>
            </el-form-item>

            <el-form-item prop="account">
              <template #label>
                <span class="field-label">Compute Resource Account</span>
                <span class="label-helper">required</span>
              </template>

              <div v-if="!hasComputeResources && !isLoadingAccounts" class="no-accounts-warning">
                <div class="warning-content">
                  <div class="warning-icon">⚠️</div>
                  <div>
                    <strong>No cloud account yet</strong>
                    <p>
                      A compute node runs in a cloud account you've connected. Connect your AWS account to continue.
                    </p>
                    <bf-button class="secondary compact" @click="connectVisible = true">Connect AWS account</bf-button>
                  </div>
                </div>
              </div>

              <el-select
                v-else
                v-model="computeNode.account"
                placeholder="Select a compute resource account"
                :disabled="isLoading || isLoadingAccounts"
                :loading="isLoadingAccounts"
                class="account-select"
                popper-class="account-select-popper"
              >
                <el-option
                  v-for="account in computeResourceAccounts"
                  :key="account.uuid"
                  :value="account.uuid"
                  :label="getResourceDisplayName(account)"
                  class="account-option"
                >
                  <span style="display: block; font-weight: 600; font-size: 14px;">{{ getResourceDisplayName(account) }}</span>
                  <span style="display: block; border-top: 1px solid #e4e7ed; padding-top: 4px; margin-top: 4px; font-size: 12px; color: #909399; font-family: Monaco, Menlo, monospace;">
                    {{ formatAccountId(account.accountId) }} - {{ account.accountType }}
                  </span>
                </el-option>
              </el-select>

              <div v-if="hasComputeResources" class="field-help">
                Select the cloud account where this compute node will be created.
              </div>
            </el-form-item>
          </el-form>
        </div>
      </div>

      <!-- Step 2: Infrastructure -->
      <div v-show="currentStep === 2" class="step-panel">
        <div class="step-header">
          <h3 class="step-title">Infrastructure Configuration</h3>
          <p class="step-description">Configure the provisioner image and deployment mode for your compute node.</p>
        </div>

        <div class="form-section">
          <div v-if="regions.length" class="form-field">
            <label class="field-label">Region</label>
            <el-select
              :model-value="selectedRegion"
              :disabled="isLoading"
              class="region-select"
              aria-label="Region"
              @update:model-value="(r) => (computeNode.region = regionFormValue(r, computeResourcesStore.computeNodeRegions))"
            >
              <el-option v-for="r in regions" :key="r" :value="r" :label="regionLabel(r)" />
            </el-select>
            <div class="field-help">
              The AWS region the node runs in: its compute, and the files it works on, stay there. It can't be changed later.
              <template v-if="outsideHome">
                The region must be enabled in your AWS account. Compliant mode, LLM access, and notebooks on secure nodes aren't available in this region yet.
                "Try this app", release reports and sample outputs can't be made on a node here either: use the shared Pennsieve compute node, or one in {{ regionLabel(regions[0]) }}, for those.
                Steps set to run on Lambda run on ECS instead.
              </template>
            </div>
          </div>

          <div class="form-field">
            <label class="field-label">Deployment Mode</label>
            <el-radio-group v-model="computeNode.deploymentMode" class="deployment-mode-group">
              <div class="deployment-mode-option">
                <el-radio value="basic">Basic</el-radio>
                <span class="mode-description">Uses your default VPC. Best for development and cost-sensitive workloads.</span>
              </div>
              <div class="deployment-mode-option">
                <el-radio value="secure">Secure</el-radio>
                <span class="mode-description">Dedicated VPC with NAT Gateway and VPC flow logs. Best for production workloads needing isolation.</span>
              </div>
              <div class="deployment-mode-option">
                <el-radio value="compliant" :disabled="outsideHome">Compliant</el-radio>
                <span class="mode-description">Dedicated VPC with VPC endpoints (no internet access), KMS encryption, and flow logs. Best for HIPAA/NIST regulated environments.<template v-if="outsideHome"> Not available in {{ regionLabel(selectedRegion) }} yet.</template></span>
              </div>
            </el-radio-group>
          </div>

          <div class="advanced-toggle" @click="showAdvancedSettings = !showAdvancedSettings">
            <span class="advanced-toggle-icon">{{ showAdvancedSettings ? '&#9662;' : '&#9656;' }}</span>
            <span>Advanced Settings</span>
          </div>

          <div v-show="showAdvancedSettings" class="form-field advanced-field">
            <label class="field-label">Provisioner Image</label>
            <div class="provisioner-input">
              <el-input
                v-model="computeNode.provisionerImage"
                placeholder="pennsieve/compute-node-aws-provisioner-v2"
                :disabled="isLoading"
              />
              <span class="provisioner-separator">:</span>
              <span class="provisioner-tag" :class="{ unresolved: !latestProvisionerVersion }">
                {{ latestProvisionerVersion || 'newest release' }}
              </span>
            </div>
            <div class="field-help">
              The container image used to provision infrastructure in your cloud account.
              New nodes are always created with the newest released provisioner version{{ latestProvisionerVersion ? ` (${latestProvisionerVersion})` : '' }}.
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: AI Access -->
      <div v-show="currentStep === 3" class="step-panel">
        <div class="step-header">
          <h3 class="step-title">AI Access</h3>
          <p class="step-description">Configure LLM access for your compute node's workflow processors.</p>
        </div>

        <div class="form-section">
          <div class="form-field llm-toggle-field">
            <div class="llm-toggle-row">
              <div class="llm-toggle-info">
                <label class="field-label">Enable LLM Access</label>
                <div class="field-help">
                  When enabled, workflow processors running on this compute node can call AI language models through the Pennsieve LLM Governor, which enforces budget limits and usage tracking. The default budget is $5 per day. To adjust this limit, contact the Pennsieve team.
                  <template v-if="outsideHome"> Not available in {{ regionLabel(selectedRegion) }} yet.</template>
                </div>
              </div>
              <el-switch v-model="computeNode.enableLLMAccess" :disabled="isLoading || outsideHome" />
            </div>
          </div>

          <div v-if="requiresBaaAck" class="form-field baa-field">
            <div class="baa-notice">
              <strong>Business Associate Agreement (BAA) Required</strong>
              <p>
                You have selected a secure or compliant deployment mode with LLM access enabled.
                Because AI model calls may involve processing protected health information (PHI),
                you must confirm that an AWS Business Associate Agreement (BAA) is in place for your target account.
              </p>
              <el-checkbox v-model="computeNode.llmBaaAcknowledged" :disabled="isLoading">
                I confirm that an AWS Business Associate Agreement (BAA) is in place for the target AWS account.
              </el-checkbox>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Compute Capabilities (GPU + interactive) -->
      <div v-show="currentStep === 4" class="step-panel">
        <div class="step-header">
          <h3 class="step-title">Compute Capabilities</h3>
          <p class="step-description">Optional add-ons for this node: GPU instances for hardware-accelerated workloads, and interactive Jupyter notebook sessions in workflows.</p>
        </div>

        <div class="form-section">
          <div class="form-field llm-toggle-field">
            <div class="llm-toggle-row">
              <div class="llm-toggle-info">
                <label class="field-label">Enable GPU Support</label>
                <div class="field-help">
                  When enabled, an Auto Scaling Group with GPU instances is provisioned in your account. Instances scale to zero when idle to minimize costs.
                </div>
              </div>
              <el-switch v-model="computeNode.enableGpu" :disabled="isLoading" />
            </div>
          </div>

          <template v-if="computeNode.enableGpu">
            <div class="form-field">
              <label class="field-label">GPU Tier</label>
              <div v-if="isLoadingGpuTiers" class="field-help">Loading available tiers...</div>
              <div v-else class="gpu-tier-cards">
                <div
                  v-for="tier in gpuTiers"
                  :key="tier.tier"
                  class="gpu-tier-card"
                  :class="{ selected: computeNode.gpuTier === tier.tier }"
                  @click="computeNode.gpuTier = tier.tier"
                >
                  <div class="gpu-tier-header">
                    <span class="gpu-tier-name">{{ tier.tier }}</span>
                    <span class="gpu-tier-price">${{ tier.pricePerHour.toFixed(2) }}/hr</span>
                  </div>
                  <div class="gpu-tier-specs">
                    <span>{{ tier.gpu }}</span>
                    <span>{{ tier.gpuMemoryGB }} GB VRAM</span>
                    <span>{{ tier.vcpus }} vCPUs</span>
                    <span>{{ tier.memoryGB }} GB RAM</span>
                  </div>
                  <div class="gpu-tier-instance">{{ tier.instanceType }}</div>
                </div>
              </div>
            </div>

            <div class="form-field">
              <label class="field-label">Max GPU Instances</label>
              <el-input-number
                v-model="computeNode.maxGpuInstances"
                :min="1"
                :max="10"
                :disabled="isLoading"
                size="default"
              />
              <div class="field-help">
                Maximum number of GPU instances in the Auto Scaling Group. Instances scale to zero when idle.
              </div>
            </div>
          </template>

          <div class="form-field llm-toggle-field">
            <div class="llm-toggle-row">
              <div class="llm-toggle-info">
                <label class="field-label">Enable Interactive Notebooks</label>
                <div class="field-help">
                  When enabled, workflows on this node can include interactive Jupyter notebook steps. Provisions a shared per-account load balancer + DNS (≈ $17–35/mo while enabled); $0 when disabled. Not available in compliant mode.
                  <template v-if="notebooksUnavailable"> Not available on secure nodes in {{ regionLabel(selectedRegion) }} yet: choose Basic mode for notebooks.</template>
                </div>
              </div>
              <el-switch v-model="computeNode.enableInteractive" :disabled="isLoading || notebooksUnavailable" />
            </div>
          </div>

          <template v-if="computeNode.enableInteractive">
            <div class="form-field">
              <label class="field-label">Max Concurrent Sessions</label>
              <el-input-number
                v-model="computeNode.maxInteractiveSessions"
                :min="1"
                :max="50"
                :disabled="isLoading"
                size="default"
              />
              <div class="field-help">
                Maximum number of simultaneous interactive notebook sessions on this node.
              </div>
            </div>
          </template>
        </div>
      </div>
    </dialog-body>

    <template #footer>
      <div class="dialog-footer">
        <bf-button
          class="secondary"
          @click="advanceStep(-1)"
          :disabled="isLoading"
        >
          {{ stepBackText }}
        </bf-button>
        <bf-button
          class="primary"
          @click="advanceStep(1)"
          :disabled="!hasComputeResources || (currentStep === 3 && !llmValid) || isLoading"
          :loading="isLoading"
        >
          {{ isLoading ? 'Creating Node...' : proceedText }}
        </bf-button>
      </div>
    </template>
  </el-dialog>
  <ConnectAwsAccountDialog v-model="connectVisible" @connected="onAccountConnected" />
</template>

<style scoped lang="scss">
@use '../../../styles/_theme.scss';

.create-compute-node-dialog {
  // Step Indicator
  .step-indicator {
    display: flex;
    justify-content: space-between;
    margin-bottom: 32px;
    padding: 0 16px;
    position: relative;

    &::before {
      content: "";
      position: absolute;
      top: 16px;
      left: 48px;
      right: 48px;
      height: 2px;
      background-color: theme.$gray_2;
      z-index: 0;
    }
  }

  .step-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    z-index: 1;
    flex: 1;

    .step-number {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background-color: theme.$gray_2;
      color: theme.$gray_4;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 8px;
      transition: all 0.2s ease;
    }

    .step-label {
      font-size: 12px;
      color: theme.$gray_4;
      font-weight: 500;
      text-align: center;
      transition: color 0.2s ease;
    }

    &.active {
      .step-number {
        background-color: theme.$purple_3;
        color: white;
      }
      .step-label {
        color: theme.$purple_3;
        font-weight: 600;
      }
    }

    &.completed {
      .step-number {
        background-color: theme.$green_1;
        color: white;
      }
      .step-label {
        color: theme.$gray_5;
      }
      .check-icon {
        font-size: 16px;
      }
    }
  }

  // Step panels
  .step-panel {
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .step-header {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid theme.$gray_2;

    .step-title {
      font-size: 18px;
      font-weight: 600;
      color: theme.$gray_6;
      margin: 0 0 8px 0;
    }

    .step-description {
      font-size: 14px;
      color: theme.$gray_4;
      margin: 0;
      line-height: 1.5;
    }
  }

  .info-section {
    margin-bottom: 32px;
  }

  .info-card {
    background: theme.$gray_1;
    border: 1px solid theme.$gray_2;
    border-radius: 8px;
    padding: 20px;

    .info-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;

      h3 {
        font-size: 16px;
        font-weight: 500;
        color: theme.$gray_6;
        margin: 0;
      }

      svg {
        color: theme.$purple_2;
        flex-shrink: 0;
      }
    }

    p {
      font-size: 14px;
      color: theme.$gray_5;
      line-height: 1.5;
      margin: 0 0 16px 0;
    }

    .creation-info {
      .timing-notice {
        background: rgba(theme.$teal_1, 0.1);
        border-left: 3px solid theme.$teal_1;
        padding: 12px;
        border-radius: 4px;
        font-size: 14px;
        color: theme.$gray_6;
        line-height: 1.4;

        strong {
          color: theme.$teal_1;
        }
      }
    }
  }

  .form-section {
    .el-form-item {
      margin-bottom: 24px;
    }

    .form-field {
      margin-bottom: 24px;
    }

    .el-form-item {
      .field-label {
        font-weight: 500;
        color: theme.$gray_6;
        font-size: 14px;
      }

      .label-helper {
        color: theme.$red_1;
        font-size: 12px;
        font-weight: 400;
        margin-left: 4px;
      }
    }

    .form-field > .field-label {
      font-weight: 500;
      color: theme.$gray_6;
      font-size: 14px;
      display: block;
      margin-bottom: 8px;
    }

    .field-help {
      font-size: 12px;
      color: theme.$gray_4;
      margin-top: 6px;
      line-height: 1.4;
    }

    .region-select {
      width: 100%;
    }

    .account-select {
      width: 100%;

      :deep(.el-select__wrapper) {
        min-height: 40px;
      }
    }

    // Target Element Plus dropdown options with deep selector
    :deep(.el-select-dropdown__item) {
      &.account-option {
        .account-name {
          display: block;
          font-weight: 600;
          color: var(--el-text-color-primary);
          font-size: 14px;
          line-height: 1.4;
        }

        .account-details {
          display: block;
          color: var(--el-text-color-secondary);
          font-size: 12px;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          margin-top: 2px;
          line-height: 1.3;
        }
      }
    }

    // Also target the option wrapper directly
    :deep(.el-option) {
      &.account-option {
        .account-name {
          display: block;
          font-weight: 600;
          color: var(--el-text-color-primary);
          font-size: 14px;
          line-height: 1.4;
        }

        .account-details {
          display: block;
          color: var(--el-text-color-secondary);
          font-size: 12px;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          margin-top: 2px;
          line-height: 1.3;
        }
      }
    }

    .no-accounts-warning {
      .warning-content {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 16px;
        background: rgba(#F59E0B, 0.05);
        border: 1px solid rgba(#F59E0B, 0.15);
        border-radius: 8px;

        .warning-icon {
          font-size: 20px;
          flex-shrink: 0;
          margin-top: 2px;
        }

        strong {
          color: theme.$gray_6;
          font-size: 14px;
          display: block;
          margin-bottom: 4px;
        }

        p {
          color: theme.$gray_5;
          font-size: 13px;
          margin: 0 0 12px 0;
          line-height: 1.4;
        }

      }
    }

    // Deployment mode styles
    .deployment-mode-group {
      display: flex;
      flex-direction: column;
      gap: 0;
      width: 100%;
    }

    .deployment-mode-option {
      display: flex;
      flex-direction: column;
      width: 100%;
      box-sizing: border-box;
      padding: 12px 16px;
      border: 1px solid theme.$gray_2;
      border-radius: 6px;
      margin-bottom: 8px;
      transition: border-color 0.2s ease;

      &:hover {
        border-color: theme.$gray_3;
      }

      :deep(.el-radio) {
        margin-right: 0;
        font-weight: 500;
      }

      .mode-description {
        font-size: 12px;
        color: theme.$gray_4;
        line-height: 1.4;
        margin-top: 4px;
        padding-left: 24px;
      }
    }

    // Advanced settings toggle
    .advanced-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      color: theme.$gray_5;
      margin-bottom: 16px;
      user-select: none;

      &:hover {
        color: theme.$purple_2;
      }

      .advanced-toggle-icon {
        font-size: 10px;
        line-height: 1;
      }
    }

    .advanced-field {
      .provisioner-input {
        display: flex;
        align-items: center;
        gap: 0;

        .provisioner-separator {
          font-size: 16px;
          font-weight: 600;
          color: theme.$gray_4;
          padding: 0 6px;
          flex-shrink: 0;
        }

        .provisioner-tag {
          font-family: 'Courier New', monospace;
          font-size: 13px;
          color: theme.$gray_6;
          background: theme.$gray_1;
          padding: 8px 8px;
          border-radius: 4px;
          white-space: nowrap;

          &.unresolved {
            color: theme.$gray_4;
            font-style: italic;
          }
        }
      }
    }

    // LLM toggle styles
    .llm-toggle-field {
      .llm-toggle-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
      }

      .llm-toggle-info {
        flex: 1;
      }
    }

    // GPU tier cards
    .gpu-tier-cards {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .gpu-tier-card {
      border: 2px solid theme.$gray_2;
      border-radius: 8px;
      padding: 12px;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        border-color: theme.$gray_3;
      }

      &.selected {
        border-color: theme.$purple_3;
        background: rgba(theme.$purple_3, 0.03);
      }

      .gpu-tier-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .gpu-tier-name {
          font-weight: 600;
          font-size: 14px;
          color: theme.$gray_6;
          text-transform: capitalize;
        }

        .gpu-tier-price {
          font-size: 13px;
          font-weight: 600;
          color: theme.$purple_3;
        }
      }

      .gpu-tier-specs {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        font-size: 12px;
        color: theme.$gray_5;
        margin-bottom: 4px;
      }

      .gpu-tier-instance {
        font-size: 11px;
        color: theme.$gray_4;
        font-family: 'Monaco', 'Menlo', monospace;
      }
    }

    // BAA notice styles
    .baa-field {
      .baa-notice {
        background: rgba(#F59E0B, 0.05);
        border: 1px solid rgba(#F59E0B, 0.15);
        border-radius: 8px;
        padding: 16px;

        strong {
          color: theme.$gray_6;
          font-size: 14px;
          display: block;
          margin-bottom: 8px;
        }

        p {
          color: theme.$gray_5;
          font-size: 13px;
          margin: 0 0 12px 0;
          line-height: 1.5;
        }

        :deep(.el-checkbox) {
          align-items: flex-start;

          .el-checkbox__label {
            font-size: 13px;
            color: theme.$gray_5;
            line-height: 1.4;
            white-space: normal;
          }
        }
      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }

  // Element UI Form Overrides
  :deep(.el-form-item__label) {
    font-weight: 500;
    color: theme.$gray_6;
    margin-bottom: 8px;
  }

  :deep(.el-input__wrapper) {
    border-radius: 6px;
    border: 1px solid theme.$gray_3;
    transition: all 0.2s ease;

    &:hover {
      border-color: theme.$gray_4;
    }

    &.is-focus {
      border-color: theme.$purple_2;
      box-shadow: 0 0 0 2px rgba(theme.$purple_2, 0.1);
    }
  }

  :deep(.el-textarea__inner) {
    border-radius: 6px;
    border: 1px solid theme.$gray_3;
    font-family: inherit;
    transition: all 0.2s ease;
    resize: vertical;
    min-height: 80px;

    &:hover {
      border-color: theme.$gray_4;
    }

    &:focus {
      border-color: theme.$purple_2;
      box-shadow: 0 0 0 2px rgba(theme.$purple_2, 0.1);
    }
  }

  :deep(.el-select__wrapper) {
    border-radius: 6px;
    border: 1px solid theme.$gray_3;
    transition: all 0.2s ease;

    &:hover {
      border-color: theme.$gray_4;
    }

    &.is-focused {
      border-color: theme.$purple_2;
      box-shadow: 0 0 0 2px rgba(theme.$purple_2, 0.1);
    }
  }

  :deep(.el-input__count) {
    font-size: 11px;
    color: theme.$gray_4;
  }

  :deep(.el-form-item.is-error) {
    .el-input__wrapper {
      border-color: theme.$red_1;

      &:hover, &.is-focus {
        border-color: theme.$red_1;
        box-shadow: 0 0 0 2px rgba(theme.$red_1, 0.1);
      }
    }

    .el-textarea__inner {
      border-color: theme.$red_1;

      &:hover, &:focus {
        border-color: theme.$red_1;
        box-shadow: 0 0 0 2px rgba(theme.$red_1, 0.1);
      }
    }

    .el-select__wrapper {
      border-color: theme.$red_1;

      &:hover, &.is-focused {
        border-color: theme.$red_1;
        box-shadow: 0 0 0 2px rgba(theme.$red_1, 0.1);
      }
    }
  }

  :deep(.el-form-item__error) {
    color: theme.$red_1;
    font-size: 12px;
    line-height: 1.4;
  }

  // Dialog styling
  :deep(.el-dialog) {
    border-radius: 8px;

    .el-dialog__header {
      padding: 20px 24px 0;
    }

    .el-dialog__body {
      padding: 20px 24px;
    }

    .el-dialog__footer {
      padding: 0 24px 24px;
    }
  }

  // Button styling
  :deep(.bf-button) {
    &.primary {
      background: theme.$purple_2;
      border-color: theme.$purple_2;
      color: white;

      &:hover:not(:disabled) {
        background: theme.$purple_1;
        border-color: theme.$purple_1;
      }

      &:disabled {
        background: theme.$gray_3;
        border-color: theme.$gray_3;
        color: theme.$gray_4;
        cursor: not-allowed;
      }
    }

    &.secondary {
      background: white;
      border-color: theme.$gray_3;
      color: theme.$gray_6;

      &:hover:not(:disabled) {
        border-color: theme.$gray_4;
        background: theme.$gray_1;
      }
    }
  }
}
</style>

<style lang="scss">
.account-select-popper {
  .el-select-dropdown__item {
    height: auto !important;
    line-height: 1.4 !important;
    padding: 8px 12px !important;
    white-space: normal !important;
  }
}
</style>