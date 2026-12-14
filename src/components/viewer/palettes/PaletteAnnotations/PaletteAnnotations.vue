<template>
  <div class="palette-annotations">
    <div class="annotations-heading">
      <div class="heading-title-wrap">
        <h2 class="heading-title">Layers</h2>
        <el-tooltip
          v-if="isTimeseriesViewer"
          placement="bottom-start"
          popper-class="layers-info-tooltip"
          content="Select a layer to step through its annotations using the Previous / Next Annotation buttons in the toolbar below."
        >
          <el-icon
            class="info-icon"
            :size="15"
          >
            <InfoFilled />
          </el-icon>
        </el-tooltip>
      </div>
      <div class="heading-actions">
        <!-- Timeseries annotations are view-only, so new layers are slide-only -->
        <bf-button
          v-if="!isTimeseriesViewer"
          class="new-layer-btn"
          @click="createLayer"
        >
          <IconPlus
            :height="12"
            :width="12"
          />
          New Layer
        </bf-button>
        <el-tooltip
          placement="top"
          content="Show / hide all layers"
          :popper-options="{ boundariesElement: 'window' }"
          :show-after="300"
        >
          <button
            class="toggle-all-btn"
            @click="toggleAllGroupsVisibility"
          >
            <IconEyeball
              :height="16"
              :width="16"
            />
          </button>
        </el-tooltip>
      </div>
    </div>

    <div id="annotationWrap">
      <accordion
        v-for="(layer, index) in viewerAnnotations"
        :ref="`accordion-${layer.id}`"
        :key="layer.id"
        :title="layer.name"
        :selected="layer.selected"
        icon="blackfynn:chevron-down-small"
        :border-color="layer.hexColor"
        :layer-id="layer.id"
        :default-open="index === 0"
        @selectItem="onLayerSelected(layer.id)"
      >
        <template #operations>
          <annotation-group
            ref="annotationGroup"
            :hide-title="false"
            :layer="layer"
            :orig-label="layer.name"
            :can-crud-annotation="getPermission('editor')"
          />
        </template>

        <template #items>
          <div >
            <template
              v-for="annotation in layer.annotations.filter(ann => ann.layer_id === layer.id)"
              :key="annotation.id"
            >
              <ts-annotation
                v-if="isTimeseriesViewer"
                :ref="`ann-${annotation.id}`"
                :annotation="annotation"
                :can-delete="canDeleteFromLayer(layer)"
              />
              <image-annotation
                v-else
                :id="`ann-${annotation.id}`"
                :layer-id="layer.id"
                :annotation="annotation"
                :can-crud-annotation="getPermission('editor')"
              />
            </template>
          </div>
        </template>
      </accordion>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { mapActions, mapGetters, mapState } from 'vuex'
import { useViewerInstance } from '@/composables/useViewerInstance'
import {
  pathEq,
  propOr,
  head
} from 'ramda'

import EventBus from '../../../../utils/event-bus'

import Accordion from '../../../shared/Accordion/Accordion.vue'
import AnnotationGroup from './AnnotationGroup.vue'
import TsAnnotation from './TSAnnotation.vue'
import IconPlus from "../../../icons/IconPlus.vue"
import IconEyeball from "../../../icons/IconEyeball.vue"
import { InfoFilled } from "@element-plus/icons-vue"
import ImageAnnotation from "./ImageAnnotation.vue"
import BfButton from "@/components/shared/bf-button/BfButton.vue";

export default {
  name: 'PaletteAnnotations',

  components: {
    BfButton,
    IconEyeball,
    InfoFilled,
    IconPlus,
    Accordion,
    AnnotationGroup,
    TsAnnotation
  },

  props: {
    windowHeight: {
      type: Number,
      default: 0
    }
  },

  setup() {
    // Setup viewer controls (new 1.1.0 API)
    const viewerControls = useViewerInstance()
    const { annotations: viewerAnnotations } = viewerControls

    return {
      viewerControls,
      viewerAnnotations
    }
  },

  computed: {
    ...mapGetters(['getPermission']),
    // Keep Vuex for activeViewer and activeAnnotation if not yet migrated
    ...mapState('viewerModule', ['activeViewer', 'activeAnnotation']),

    /**
     * Compute if the active viewer is a timeseries viewer
     * @returns {Boolean}
     */
    isTimeseriesViewer: function() {
      return pathEq(['content', 'packageType'], 'TimeSeries', this.activeViewer)
    }
  },

  watch: {
    activeAnnotation: function() {
      if (this.activeAnnotation) {
        this.viewAnnotation(this.activeAnnotation.id)
      }
    }
  },

  methods: {
    /**
     * Whether the current user can delete annotations in this layer.
     * Layers read from the recording bundle (ids prefixed `bundle:`) are read-only
     * in ts-viewer, and only editors can delete from API layers.
     * @param {Object} layer
     * @returns {Boolean}
     */
    canDeleteFromLayer: function(layer) {
      const isBundleLayer = String(layer.id).startsWith('bundle:')
      return !isBundleLayer && this.getPermission('editor')
    },

    onLayerSelected: function(layer_id) {
      // Fold all layers except selected one.
      for (let [key, value] of Object.entries(this.$refs)) {
        if (/^accordion/.test(key) && value[0].layerId !== layer_id) {
          value[0].fold()
        }
      }

      // Use viewer controls API
      this.viewerControls.setActiveLayer(layer_id)
    },

    /**
     * View annotation
     * Opens annotation palette, opens the layer for the annotation
     * and scrolls the palette to the annotation
     * @param {Number} id
     */
    viewAnnotation: function(id) {
      // Find annotation by ID across all layers
      const allAnnotations = this.viewerAnnotations.flatMap(layer => layer.annotations || [])
      const annotation = allAnnotations.find(ann => ann.id === id)
      const layerId = propOr('', 'layer_id', annotation)

      if (layerId) {
        const layer = head(this.$refs[`accordion-${layerId}`])

        this.onLayerSelected(layerId)
        layer.open = true

        // Select annotation and scroll it into view
        this.$nextTick(() => {
          const annotationEl = this.$refs[`ann-${id}`][0].$el
          if (annotationEl) {
            annotationEl.scrollIntoView()
          }
        })
      }
    },

    toggleAllGroupsVisibility: function() {
      const hiddenLayers = this.viewerAnnotations.filter(layer => layer.visible === false)
      const totalLayers = this.viewerAnnotations.length
      const shouldShowAll = hiddenLayers.length === totalLayers

      const groups = this.$refs.annotationGroup
      if (groups && groups.length > 0) {
        groups.forEach((group) => {
          if (group && group.toggleLayer) {
            group.toggleLayer(shouldShowAll)
          }
        })
      }
    },

    /**
     * Open layer window in create state
     */
    createLayer: function(evt) {
      //TODO move to vuex
      EventBus.$emit('active-viewer-action', {
        method: 'openLayerWindow',
        payload: {
          isCreating: true
        }
      })
    },
  }
}
</script>

<style lang="scss">
.layers-info-tooltip {
  line-height: 1.4;
  max-width: 220px;
}
</style>

<style lang="scss" scoped>
@use '../../../../styles/theme';

.palette-annotations {
  background: #fff;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.annotations-heading {
  align-items: center;
  background: theme.$white;
  border-bottom: solid 1px theme.$gray_2;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  min-height: 44px;
  padding: 0 8px 0 15px;
  overflow: hidden;
  scrollbar-gutter: stable;
}

.heading-title-wrap {
  align-items: center;
  display: flex;
  flex: 1;
  gap: 6px;
}

.info-icon {
  color: theme.$gray_4;
  flex-shrink: 0;

  &:hover {
    color: theme.$purple_1;
  }
}

.heading-title {
  color: theme.$gray_6;
  font-size: 13px;
  font-weight: 600;
  margin: 0;
}

.heading-actions {
  align-items: center;
  display: flex;
  gap: 8px;
}

.toggle-all-btn {
  align-items: center;
  border-radius: 4px;
  color: theme.$gray_5;
  display: flex;
  justify-content: center;
  padding: 4px;

  &:hover, &:focus {
    background: theme.$gray_0;
    color: theme.$app-primary-color;
  }
}

#annotationWrap {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  // Reserve scrollbar space so rows don't shift when it appears
  scrollbar-gutter: stable;
  position: relative;
}
</style>