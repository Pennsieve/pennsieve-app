<template>
  <div>
    <div class="bf-viewer">
      <div class="viewer-header">
        <stage-actions>
          <template #left>
            <div class="file-info">{{ packageName }}</div>
          </template>
          <template #right>
            <router-link
              class="close-action"
              :to="{
                name: 'file-record',
                params: {},
              }"
            >
              <button class="close-btn">Close</button>
            </router-link>
          </template>
        </stage-actions>
      </div>

      <div id="viewer-wrap">
        <viewer-toolbar v-show="!hideToolbars" class="left">
          <el-tooltip
            v-for="tool in availableTools"
            :key="tool.eventName"
            placement="right"
            :content="tool.tooltip"
          >
            <button
              class="btn-icon"
              :class="[
                tool.eventName === viewerActiveTool
                  ? `selected ${tool.icon}`
                  : `${tool.icon}`,
              ]"
              @click="onSetActiveTool(tool.eventName)"
            >
              <component :is="tool.icon" :height="20" :width="20" />
            </button>
          </el-tooltip>
        </viewer-toolbar>

        <div v-if="!hasItems" id="empty">
          <IconNeural
            class="neural-icon"
            :height="50"
            :width="50"
            :original="true"
          />
          <h2 class="sharp-sans">No package selected</h2>
          <p>
            Select a package that you want to view from your
            <router-link :to="{ name: 'datasets-list' }"> Datasets </router-link
            >.
          </p>
        </div>

        <viewer-pane
          v-else
          ref="viewerPane"
          :pkg="activeViewer"
          :side-panel-open="viewerSidePanelOpen"
        />

        <viewer-toolbar v-show="!hideToolbars" class="right">
          <el-tooltip
            v-for="palette in availablePalettes"
            :key="palette.eventName"
            placement="left"
            :content="palette.tooltip"
          >
            <button
              class="btn-icon"
              :class="computePaletteClass(palette.eventName)"
              @click="togglePanel(palette)"
            >
              <component :is="palette.icon" :height="20" :width="20" />
            </button>
          </el-tooltip>
        </viewer-toolbar>

        <bf-viewer-side-panel
          :side-panel-open="viewerSidePanelOpen"
          :side-panel-view="viewerSidePanelView"
          :active-viewer="activeViewer"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import { propOr, pathOr, path, defaultTo, prop, find, propEq } from "ramda";

import ViewerToolsPalettes from "../ViewerToolsPalettes";
import ViewerPane from "../ViewerPane/ViewerPane.vue";
import BfViewerSidePanel from "../BfViewerSidePanel/BfViewerSidePanel.vue";
import ViewerToolbar from "../ViewerToolbar/ViewerToolbar.vue";

import Request from "../../../mixins/request";
import EventBus from "../../../utils/event-bus";
import { viewerSidePanelTypes, viewerToolTypes } from "@/utils/constants";
import IconNeural from "../../icons/IconNeural.vue";
import StageActions from "../../shared/StageActions/StageActions.vue";
import BfStage from "../../layout/BfStage/BfStage.vue";
import IconHand from "../../icons/IconHand.vue";
import IconDashedAnnotation from "../../icons/IconDashedAnnotation.vue";
import IconPencil from "../../icons/IconPencil.vue";
import IconRuler from "../../icons/IconRuler.vue";
import IconAnnotation from "../../icons/IconAnnotation.vue";
import IconCompass from "../../icons/IconCompass.vue";
import IconChannel from "../../icons/IconChannel.vue";
import IconInfo from "../../icons/IconInfo.vue";
import IconLink from "@/components/icons/IconLink.vue";
import IconMouseCursor from "../../icons/IconMouseCursor.vue";
import { useGetToken } from "@/composables/useGetToken";
import {
  useHandleXhrError,
  useSendXhr,
} from "@/mixins/request/request_composable";
import { useViewerInstance } from "@/composables/useViewerInstance";

export default {
  name: "PsViewer",
  components: {
    StageActions,
    IconNeural,
    ViewerPane,
    BfStage,
    BfViewerSidePanel,
    ViewerToolbar,
    IconHand,
    IconLink,
    IconDashedAnnotation,
    IconPencil,
    IconRuler,
    IconAnnotation,
    IconCompass,
    IconChannel,
    IconInfo,
    IconMouseCursor,
  },
  mixins: [Request, ViewerToolsPalettes],
  data: function () {
    return {
      isPackageLoading: false,
    };
  },
  computed: {
    ...mapState([
      "config",
      "dataset",
      "profile",
      "activeOrganization",
      "bulkEditingChannels",
    ]),
    ...mapState("viewerModule", [
      "activeViewer",
      "viewerSidePanelOpen",
      "viewerSidePanelView",
      "viewerActiveTool",
      "viewerErrors",
    ]),

    packageName: function () {
      return pathOr("file", ["content", "name"], this.activeViewer);
    },

    /**
     * Compute if left and right toolbars should be visible
     * @returns {Boolean}
     */
    hideToolbars: function () {
      const viewer = defaultTo({}, this.activeViewer);
      return Object.keys(viewer).length <= 0;
    },
    /**
     * Compute if there are any items open
     * @returns {Boolean]}
     */
    hasItems: function () {
      const queryParams = propOr({}, "query", this.$route);
      const viewer = defaultTo({}, this.activeViewer);
      return (
        Object.keys(viewer).length > 0 ||
        this.isPackageLoading ||
        (Object.keys(queryParams).length && queryParams.p)
      );
    },

    /**
     * Compute viewer error type
     * @returns {String}
     */
    viewerErrorType: function () {
      return propOr("", "error", this.viewerErrors);
    },
  },

  /**
   * Clear any stale activeViewer left over from the previous page (e.g.
   * FileDetails preview) before ViewerPane mounts, so its immediate
   * watcher doesn't fire a fetch for the wrong package.
   */
  created: function () {
    this.openViewer({});
  },

  /**
   * Vue lifecycle method
   */
  mounted: function () {
    EventBus.$on("active-viewer-action", this.onActiveViewerAction.bind(this));
    this.getFile();
  },
  beforeDestroy() {
    EventBus.$off("active-viewer-action", this.onActiveViewerAction.bind(this));
  },
  methods: {
    ...mapActions("viewerModule", [
      "openViewer",
      "setSidePanel",
      "closeViewer",
      "setActiveTool",
      "setViewerErrors",
    ]),
    ...mapActions(["setDatasetRole"]),

    /**
     * Watch active viewer change
     */
    watchActiveViewer: function () {
      // Reset palette if new viewer doesn't have that palette
      if (this.availablePalettes) {
        const paletteExists = find(
          propEq("eventName", this.viewerSidePanelView),
          this.availablePalettes
        );
        if (!paletteExists) {
          this.setSidePanel({
            open: this.viewerSidePanelOpen,
            view: viewerSidePanelTypes.INFO_PANEL,
          });
        }
      }
      // Reset tool if new viewer doesn't have that palette
      if (this.availableTools) {
        const toolExists = find(
          propEq("eventName", this.viewerActiveTool),
          this.availableTools
        );
        if (!toolExists) {
          this.onSetActiveTool(viewerToolTypes.POINTER);
        }
      }
    },
    /**
     * Invoke method on viewer
     * Event emitted from palettes
     * @param {Object} evt
     */
    onActiveViewerAction: function (evt) {
      if (this.$refs.viewerPane) {
        this.$refs.viewerPane.activeViewerAction(evt);
      }
    },
    /**
     * Get file data to send to bf-viewer
     */
    getFile: function () {
      useGetToken()
        .then((token) => {
          this.isPackageLoading = true;
          const id = pathOr("", ["params", "fileId"], this.$route);
          const url = `${this.config.apiUrl}/packages/${id}?api_key=${token}`;

          return useSendXhr(url).then((response) => {
            this.openViewer(response);
            this.isPackageLoading = false;
            // Get the dataset info if not already available
            const datasetId = path(["content", "datasetId"], response);
            const existingDatasetId = pathOr(
              "",
              ["content", "id"],
              this.dataset
            );
            if (datasetId && datasetId !== existingDatasetId) {
              this.fetchDataset(datasetId);
            }
          });
        })
        .catch(useHandleXhrError);
    },
    fetchDataset: function (id) {
      useGetToken()
        .then(async (token) => {
          const url = `${this.config.apiUrl}/datasets/${id}?api_key=${token}`;
          return this.sendXhr(url).then(async (response) => {
            this.$store.dispatch("updateDataset", response);
            EventBus.$emit("get-file-proxy-id");

            const datasetId = pathOr(0, ["content", "id"], this.dataset);
            const url = `${this.config.apiUrl}/datasets/${datasetId}/role?api_key=${token}`;
            return this.sendXhr(url).then((response) => {
              this.setDatasetRole(response);
            });
          });
        })
        .catch((response) => {
          this.handleXhrError(response);
        });
    },

    /**
     * Compute palette class
     * @param {String} eventName
     * @returns {String}
     */
    computePaletteClass: function (eventName) {
      return eventName === this.viewerSidePanelView && this.viewerSidePanelOpen
        ? "selected"
        : "";
    },
    /**
     * Toggle the palatte panel open/close and change palette
     * @param {String} palette
     */
    togglePanel: function (palette) {
      // don't open palette if user is bulk editing channels
      if (this.bulkEditingChannels) {
        return;
      }

      let isOpen = true;
      // If the side panel view is already set to the new view
      if (
        this.viewerSidePanelOpen &&
        this.viewerSidePanelView === palette.eventName
      ) {
        isOpen = false;
      }
      this.setSidePanel({
        view: palette.eventName,
        open: isOpen,
      });
    },

    /**
     * Handle loss changes confirmation
     */
    onConfirmLossOfChanges: function () {
      this.closeViewer();
    },

    /**
     * Set active tool in both Vuex and TSViewer's Pinia store
     * @param {String} toolName - The tool identifier
     */
    onSetActiveTool: function (toolName) {
      // Update Vuex state (for toolbar UI highlighting)
      this.setActiveTool(toolName);

      // Bridge to TSViewer's Pinia store
      const viewerControls = useViewerInstance();
      if (viewerControls && viewerControls.setActiveTool) {
        viewerControls.setActiveTool(toolName);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
@use "../../../styles/theme";

.viewer-header {
  background: white;
  border-bottom: 1px solid theme.$gray_2;
  padding: 8px 16px;
}

.close-action {
  text-decoration: none;
}

.close-btn {
  padding: 4px 16px;
  border: 1px solid theme.$gray_2;
  border-radius: 4px;
  background: white;
  color: theme.$gray_5;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  line-height: 1.4;

  &:hover {
    border-color: theme.$purple_1;
    color: theme.$purple_1;
  }
}

.file-info {
  align-self: center;
  color: theme.$gray_6;
  font-size: 14px;
  font-weight: 600;
}
.bf-viewer {
  display: flex;
  flex-direction: column;
  height: 100%;
}
#viewer-wrap {
  flex: 1;
  display: flex;
  min-height: 0;
}
#empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  text-align: center;
  .svg-icon {
    margin: 78px auto 20px auto;
    width: 100px;
  }
}
.btn-icon {
  color: theme.$gray_4;
  margin-top: 20px;
  &:first-child {
    margin: 0;
  }
  &.selected,
  &:hover,
  &[focused] {
    color: theme.$app-primary-color;
  }
  &[disabled] {
    color: theme.$gray_2;
  }
}
</style>
<style lang="scss">
#empty {
  align-self: center;
  margin-top: 48px;

  .neural-icon {
    align-self: center;
  }
}
.bf-viewer {
  paper-ripple {
    display: none;
  }
}
</style>
