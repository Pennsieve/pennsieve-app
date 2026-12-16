import { createRouter, createWebHistory } from "vue-router";
import { propOr } from 'ramda'
import { PublicationStatus, PublicationTabs } from '../utils/constants.js'
import store from '../store'
import { isFeatureEnabled } from '@/utils/features'

import NotFound from './not-found/NotFound.vue'
import MyCollectionsStage from "@/router/MyWorkSpace/MyCollectionsStage.vue";
import ResourcesList from "@/router/MyWorkSpace/ResourcesList.vue";
import ModelList from "@/components/datasets/metadata/models/modelList.vue";
import ModelSpecViewer from "@/components/datasets/metadata/models/ModelSpecViewer.vue";
import ModelSpecGenerator from "@/components/datasets/metadata/models/ModelSpecGenerator.vue";
import TemplateGallery from "@/components/datasets/metadata/models/TemplateGallery.vue";
import CdeGallery from "@/components/datasets/metadata/models/CdeGallery.vue";
import OntologyBrowser from "@/components/datasets/metadata/models/OntologyBrowser.vue";
import ReferenceCatalog from "@/components/Analysis/ReferenceData/ReferenceCatalog.vue";
import ListRecords from "@/components/datasets/metadata/records/ListRecords.vue";
import RecordSpecViewer from "@/components/datasets/metadata/records/RecordSpecViewer.vue";
import RecordSpecGenerator from "@/components/datasets/metadata/records/RecordSpecGenerator.vue";
import RecordsEmptyState from "@/components/datasets/metadata/records/RecordsEmptyState.vue";
import DatasetMetadataRecordsView from "@/router/Dataset/DatasetMetadataRecordsView.vue";
const ResetPassword = () => import('./ResetPassword/ResetPassword.vue')

const BfNavigation = () => import('../components/bf-navigation/BfNavigation.vue')
const BfNavigationSecondary = () => import('../components/bf-navigation/BfNavigationSecondary.vue')
const AnalysisNavigationSecondary = () => import('../components/bf-navigation/AnalysisNavigationSecondary.vue')

const Datasets = () => import('./Datasets/Datasets.vue')

const BfDatasetList = () => import('../components/datasets/dataset-list/BfDatasetList.vue')
const DatasetListHeader = () => import('./Datasets/DatasetListHeader.vue')
const DatasetOverview = () => import('../components/datasets/DatasetOverview/DatasetOverview.vue')
const SecondaryPageHeader = () => import('./Dataset/SecondaryPageHeader.vue')
const SecondaryPageHeaderFiles = () => import('./Dataset/SecondaryPageHeaderFiles.vue')
const DatasetActivityHeader = () => import('./Dataset/DatasetActivityHeader.vue')
const DatasetSettingsHeader = () => import('./Dataset/DatasetSettingsHeader.vue')
const DatasetPublishingHeader = () => import('./Dataset/DatasetPublishingHeader.vue')
const DatasetPublishingView = () => import('./Dataset/DatasetPublishingView.vue')
const PublicationSettingsPage = () => import('../components/datasets/settings/PublicationSettingsPage.vue')
const PublicationStatusPage = () => import('../components/datasets/settings/PublicationStatusPage.vue')
const DatasetSettingsView = () => import('./Dataset/DatasetSettingsView.vue')
const BfDatasetFiles = () => import('../components/datasets/files/BfDatasetFiles.vue')
const FileDetails = () => import('../components/datasets/files/FileDetails/FileDetails.vue')
const DatasetFilesView = () => import('./Dataset/DatasetFilesView.vue')
const DatasetActivityLog = () => import('../components/datasets/DatasetActivity/DatasetActivityLog.vue')
const DatasetManifests = () => import('../components/datasets/DatasetActivity/DatasetManifests.vue')
const DatasetActivityView = () => import('./Dataset/DatasetActivityView.vue');
const DatasetPermissionsView = () => import('./Dataset/DatasetPermissionsView.vue');
const DatasetMetadataHeader = () => import('./Dataset/DatasetMetadataHeader.vue');
const DatasetMetadataView = () => import('./Dataset/DatasetMetadataView.vue');
const DatasetMetadataModelsView = () => import('./Dataset/DatasetMetadataModelsView.vue');

const DatasetPermissionsHeader = () => import('./Dataset/DatasetPermissionsHeader.vue')
const DatasetPermissions = () => import('../components/datasets/DatasetPermissions/DatasetPermissions.vue')
const EmbargoedPermissions = () => import('../components/datasets/DatasetPermissions/EmbargoedPermissions/EmbargoedPermissions.vue')
const DatasetIntegrationsSettings = () => import('../components/datasets/settings/DatasetIntegrationsSettings.vue')
const DatasetNotificationSubscriptions = () => import('../components/notifications/NotificationSubscriptions.vue')

/**
 * ORCIDRedirect
 * ORCIDRedirect
 */

const ORCIDRedirect = () => import('../components/ORCID/ORCIDRedirect.vue')
const Redirect = () => import('./Redirect/Redirect.vue')

/**
 * GitHubRedirect
 */
const GitHubRedirect = () => import('../components/GitHub/GitHubRedirect.vue')

/**
 * Publishing Components
 */
const Publishing = () => import('./Publishing/PublishingView.vue')
const PublishingDatasetsList = () => import ('../components/Publishing/PublishingDatasetsList/PublishingDatasetsList.vue')
const PublishingProposalsList = () => import ('../components/Publishing/PublishingProposalsList/PublishingProposalsList.vue')

/**
 * Settings Components
 */
const Invite = () => import('./Invite/Invite.vue')
const SetupProfile = () => import('../components/SetupProfile/SetupProfile.vue')
const SetupFederatedLogin = () => import('../components/SetupFederatedLogin/SetupFederatedLogin.vue')
const FinalizeAccount = () => import('../components/FinalizeAccount/FinalizeAccount.vue')

const TermsOfService = () => import('./TermsOfService/TermsOfService.vue')
const CreateAccount = () => import('./CreateAccount/CreateAccount.vue')
const MyWorkSpacePage = () => import('./MyWorkSpace/MyWorkSpacePage.vue')

const WorkspaceOverviewView = () => import('./WorkspaceOverview/WorkspaceOverviewView.vue')

const Viewer = () => import('../components/viewer/PsViewer/PsViewer.vue')

const Settings = () => import('./OrgSettings/Settings.vue')
const OrgSettings = () => import('../components/OrgSettings/OrgSettings.vue')

const People = () => import('./people/People.vue')
const WorkspaceResources = () => import('./resources/WorkspaceResources.vue')
const PeopleList = () => import('../components/people/list/PeopleList.vue')

const Teams = () => import('./teams/Teams.vue')
const TeamsList = () => import('../components/teams/list/TeamsList.vue')
const TeamMembersList = () => import('../components/teams/members/TeamMembersList.vue')

/**
 * Dataset Settings
 */
const BfDatasetSettings = () => import('../components/datasets/settings/BfDatasetSettings.vue')

/**
 * User Components
 */
const UserProfile = () => import('../components/user/profile/UserProfile.vue')
const UserApiKeys = () => import('../components/user/integrations/UserApiKeys.vue')
const UserComputeResources = () => import('../components/user/integrations/UserComputeResources.vue')
const UserSecurity = () => import('../components/user/integrations/UserSecurity.vue')
const UserSupport = () => import('../components/user/integrations/UserSupport.vue')
const UserDashboard = () => import('../components/user/dashboard/UserDashboard.vue')
const UserIntegrations = () => import('../components/user/integrations/UserIntegrations.vue')
const UserOrcid = () => import('../components/user/integrations/UserOrcid.vue')
const UserGithubCode = () => import('../components/user/code/UserGithubCode.vue')
const PublishedAppDetail = () => import('../components/user/code/PublishedAppDetail.vue')
const UserGithubIntegrations = () => import('../components/user/integrations/UserGithubV2.vue')
const DataPublishingDashboard = () => import('../components/user/publishing/DataPublishingDashboard.vue')
const SharedWorkspaces = () => import('../components/user/shared/SharedWorkspaces.vue')
const SharedDatasets = () => import('../components/user/shared/SharedDatasets.vue')
const Downloads = () => import('./downloads/Downloads.vue')
const WorkspaceDownloads = () => import('../components/downloads/WorkspaceDownloads.vue')
const MyDownloads = () => import('../components/downloads/MyDownloads.vue')
const PublicDatasetList = () => import('../components/user/shared/PublicDatasetList.vue')
const PublicDatasetDetail = () => import('../components/datasets/PublicDataset/PublicDatasetDetail.vue')
const PublicDatasetOverview = () => import('../components/datasets/PublicDataset/PublicDatasetOverview.vue')
const PublicDatasetFiles = () => import('../components/datasets/PublicDataset/PublicDatasetFiles.vue')
const PublicDatasetFileDetails = () => import('../components/datasets/PublicDataset/PublicDatasetFileDetails.vue')
const PublicDatasetMetadata = () => import('../components/datasets/PublicDataset/PublicDatasetMetadata.vue')
const PublicDatasetRecords = () => import('../components/datasets/PublicDataset/PublicDatasetRecords.vue')
const PublicDatasetRecord = () => import('../components/datasets/PublicDataset/PublicDatasetRecord.vue')
const MyWorkspaceNavigationSecondary = () => import('../components/user-navigation-secondary/MyWorkspaceNavigationSecondary.vue')
const MyCollections = () => import('../components/user/collections/MyCollections.vue')
const CollectionDetails = () => import('../components/user/collections/CollectionDetails.vue')
const UserNavigation = () => import('../components/user-navigation/UserNavigation.vue')
const UserNavigationSecondary = () => import('../components/user-navigation-secondary/UserNavigationSecondary.vue')
const ComingSoon = () => import('../components/user/coming-soon/ComingSoon.vue')
const MyAnalysis = () => import('../components/user/analysis/MyAnalysis.vue')

/**
 * Analytics Components 
 */
const Analysis = () => import ('./Analysis/Analysis.vue')
const WebhooksList = () => import ('../components/Integrations/WebhooksList/WebhooksList.vue')
const IntegrationsList = () => import ('../components/Integrations/IntegrationsList/IntegrationsList.vue')
const ComputeNodesList = () => import ('../components/Analysis/ComputeNodes/ComputeNodesList.vue')
const ComputeNodeManagement = () => import ('../components/Analysis/ComputeNodes/ComputeNodeManagement.vue')
const ApplicationDetail = () => import ('../components/Analysis/Applications/ApplicationDetail.vue')
const AppManifestGuide = () => import ('../components/Analysis/Applications/AppManifestGuide.vue')
const AppManifestBuilder = () => import ('../components/Analysis/Applications/AppManifestBuilder.vue')
const ActivityMonitor = () => import ('../components/Analysis/Activity/ActivityMonitor.vue')
const RunMonitor = () => import ('../components/Analysis/RunMonitor/RunMonitor.vue')
const RunDetail = () => import ('../components/Analysis/RunMonitor/RunDetail.vue')
const NotebooksOverview = () => import ('@pennsieve/notebooks/components/Analysis/RunMonitor/NotebooksOverview.vue')
const NotebookSession = () => import ('../components/Analysis/JupyterSession/NotebookSession.vue')
const WebAppSession = () => import ('../components/Analysis/WebAppSession/WebAppSession.vue')
const WorkflowBuilder = () => import ('../components/Analysis/WorkflowBuilder/WorkflowBuilder.vue')
const WorkflowsOverview = () => import ('../components/Analysis/Workflows/WorkflowsOverview.vue')
const AppsOverview = () => import ('../components/Analysis/Applications/AppsOverview.vue')
import { galleryRedirect } from './galleryRedirect'

/**
 * Metadata Components
 */
// const DatasetRecords = () => import('../components/datasets/records/DatasetRecords/DatasetRecords.vue')
// const ModelRecordsSelector = () => import('../components/datasets/metadata/models/ModelRecordsSelector.vue')
// const Models = () => import('../components/datasets/management/GraphManagement/Models.vue')
const RelationshipTypes = () => import('../components/datasets/management/GraphManagement/RelationshipTypes.vue')
// const GraphBrowse2 = () => import('../components/datasets/records/GraphBrowser/GraphBrowse2.vue')
// const ModelInstance = () => import('../components/datasets/management/ConceptManagement/ConceptManagement.vue')
const ConceptInstance = () => import('../components/datasets/explore/ConceptInstance/ConceptInstance.vue')
const InstanceEdit = () => import('../components/datasets/explore/ConceptInstance/InstanceEdit.vue')

/**
 * 404
 */
const PS404 = () => import('../components/PS-404/PS-404.vue')
/**
 * for page navigation
 * if more navigation history is needed, this functionality should be moved to its own store. 
 */
let previousCollection = null;

function requireAdminRights(to, from, next) {
  const activeOrg = store.getters.activeOrganization
  const isAdmin = propOr(false, 'isAdmin', activeOrg)
  const isOwner = propOr(false, 'isOwner', activeOrg)
  if (isAdmin || isOwner) {
    next()
  } else {
    next({ name: 'workspace-settings-overview', params: { orgId: to.params.orgId } })
  }
}

// Web app sessions are behind a site flag. With it off, the session page
// sends you back to the run.
function requireWebAppSessions(to, from, next) {
  if (isFeatureEnabled('webAppSessions')) return next()
  const { orgId, runId } = to.params
  next(orgId ? { name: 'run-detail', params: { orgId, runId } } : { name: 'my-run-detail', params: { runId } })
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      redirect: "/my-workspace/shared",
    },
    {
      path: "/login",
      name: "login",
      components: {
        page: () => import("./Login/LoginV2.vue"),
      },
      props: false,
    },
    {
      // Interactive Jupyter notebook for a run. Its own page (keeps the
      // BfNavigation left menu) but NOT a child of Analysis, so it doesn't show
      // the Analysis tab bar — just a breadcrumb back to the run.
      name: 'run-notebook',
      path: '/:orgId/analysis/runs/:runId/notebook',
      components: {
        page: NotebookSession,
        navigation: BfNavigation,
      },
      // navigation: true passes :orgId to BfNavigation (it builds links from the
      // orgId prop); without it the left-nav router-links throw "Missing
      // required param orgId".
      props: { page: true, navigation: true },
    },
    {
      // A run's web app session (an interactive step whose app serves its
      // own page). The run page opens it in a new tab; it waits for the
      // session, then sends the tab to the app. Laid out like 'run-notebook'.
      name: 'run-session',
      path: '/:orgId/analysis/runs/:runId/session',
      beforeEnter: requireWebAppSessions,
      components: {
        page: WebAppSession,
        navigation: BfNavigation,
      },
      props: { page: true, navigation: true },
    },
    {
      name: 'my-workspace',
      path: '/my-workspace',
      components: {
        page: MyWorkSpacePage,
        navigation: UserNavigation,
        // A public dataset's sections, or My Analysis's (as a workspace's
        // Analysis); hidden on the other pages (meta.hideSecondaryNav).
        navigationSecondary: MyWorkspaceNavigationSecondary,
      },
      props: {
        page: (route) => ({
          title: route.meta?.title || "My Workspace",
          description: route.meta?.description || "Manage your personal workspace and user settings."
        }),
        navigation: true,
        navigationSecondary: true,
      },
      redirect: {
        name: 'my-settings'
      },
      children: [
        {
          name: 'my-settings',
          path: 'settings',
          meta: {
            hideSecondaryNav: true,
            title: 'Settings',
            description: 'Manage your account settings and preferences.'
          },
          components: {
            stage: UserDashboard,
            navigation: UserNavigation,
          },
          props: true,
          children: [
            {
              name: 'user-profile',
              path: 'profile',
              meta: {
                title: 'Profile',
                description: 'Manage your personal profile information and details.'
              },
              components: {
                stage: UserProfile,
                navigation: UserNavigation,
              },
              props: true
            },
            {
                name: 'user-compute-resource',
                path: 'compute-resources',
                meta: {
                  title: 'Compute Resources',
                  description: 'Manage your external compute and storage accounts.',
                },
                components: {
                  stage: UserComputeResources,
                  navigation: UserNavigation,
                },
                props: true
              },
            {
                name: 'user-compute-resource-detail',
                path: 'compute-resources/:accountId',
                meta: {
                  title: 'Compute Resource Details',
                  description: 'Manage compute resource account details.',
                },
                components: {
                  stage: () => import('../components/user/integrations/ComputeResourceDetail.vue'),
                  navigation: UserNavigation,
                },
                props: true
              },
            {
              name: 'user-integrations',
              path: 'integrations',
              meta: {
                title: 'Platform Integrations',
                description: 'Connect your account to external platforms to streamline your workflow and enhance your research capabilities.'
              },
              components: {
                stage: UserIntegrations,
                navigation: UserNavigation,
              },
              props: true,
              children: [
                {
                  name: 'user-orcid',
                  path: 'orcid',
                  meta: {
                    title: 'ORCID Integration',
                    description: 'Connect and manage your ORCID researcher identifier.',
                    breadcrumbParent: 'user-integrations'
                  },
                  components: {
                    stage: UserOrcid,
                  },
                  props: true
                },
                {
                  name: 'user-github',
                  path: 'github',
                  meta: {
                    title: 'GitHub Integration',
                    description: 'Connect and manage your GitHub account integration.',
                    breadcrumbParent: 'user-integrations'
                  },
                  components: {
                    stage: UserGithubIntegrations,
                    navigation: UserNavigation,
                  },
                  props: true
                },
                {
                  name: 'user-api',
                  path: 'api',
                  meta: {
                    title: 'API Keys',
                    description: 'Manage your API keys and access tokens.',
                    breadcrumbParent: 'user-integrations'
                  },
                  components: {
                    stage: UserApiKeys,
                    navigation: UserNavigation,
                  },
                  props: true
                },
                // {
                //   name: 'user-compute-resource',
                //   path: 'compute-resources',
                //   meta: {
                //     title: 'Compute Resources',
                //     description: 'Manage your external compute and storage accounts.',
                //     breadcrumbParent: 'user-integrations'
                //   },
                //   components: {
                //     stage: UserComputeResources,
                //     navigation: UserNavigation,
                //   },
                //   props: true
                // }
              ]
            },
            {
              name: 'user-security',
              path: 'security',
              meta: {
                title: 'Security Settings',
                description: 'Manage your account security settings, passwords, and two-factor authentication.'
              },
              components: {
                stage: UserSecurity,
                navigation: UserNavigation,
              },
              props: true
            },
            {
              name: 'user-support',
              path: 'support',
              meta: {
                title: 'Support & Help',
                description: 'Get help, access documentation, and contact our support team.'
              },
              components: {
                stage: UserSupport,
                navigation: UserNavigation,
              },
              props: true
            }
          ]
        },
        {
          // Workspace-level catalog hub (org-independent — the CDE catalog is
          // global). Landing page is a set of resource cards; each opens a
          // specific catalog. Model templates can be added as a card later.
          name: 'resources',
          path: 'resources',
          components: {
            stage: ResourcesList,
            navigation: UserNavigation,
          },
          props: true,
          meta: {
            hideSecondaryNav: true,
            title: 'Resources',
            description: 'Browse shared catalogs — common data elements (and model templates).'
          }
        },
        {
          name: 'cde-catalog',
          path: 'resources/cde-catalog',
          components: {
            stage: CdeGallery,
            navigation: UserNavigation,
          },
          props: true,
          meta: {
            hideSecondaryNav: true,
            backLink: { name: 'resources' },
            title: 'CDE Catalog',
            description: 'Browse common data elements and bundles.'
          }
        },
        {
          name: 'ontology-browser',
          path: 'resources/ontology-browser',
          components: {
            stage: OntologyBrowser,
            navigation: UserNavigation,
          },
          props: true,
          meta: {
            hideSecondaryNav: true,
            backLink: { name: 'resources' },
            title: 'Ontology Browser',
            description: 'Explore standard biomedical ontologies and their hierarchy.'
          }
        },
        {
          name: 'reference-catalog',
          path: 'resources/reference-data',
          components: {
            stage: ReferenceCatalog,
            navigation: UserNavigation,
          },
          props: true,
          meta: {
            hideSecondaryNav: true,
            backLink: { name: 'resources' },
            title: 'Reference Data',
            description: 'Browse the genomes, indexes and templates analysis apps use.'
          }
        },
        {
          name: 'data-publishing',
          path: 'publishing',
          components: {
            stage: DataPublishingDashboard,
            navigation: UserNavigation,
          },
          props: true,
          meta: {
            hideSecondaryNav: true,
            title: 'Data Publishing',
            description: 'Propose datasets to open repositories and track their review.'
          }
        },
        // Repositories and proposals were merged into one page; keep old links working
        {
          path: 'publishing/repositories',
          redirect: to => ({ name: 'data-publishing', query: to.query })
        },
        {
          path: 'publishing/proposals',
          redirect: to => ({ name: 'data-publishing', query: to.query })
        },
        {
          name: 'my-code',
          path: 'code',
          components: {
            stage: UserGithubCode,
            navigation: UserNavigation,
          },
          props: true,
          meta: {
            hideSecondaryNav: true,
            title: 'My Code',
            description: 'Connect your GitHub account to track and publish your repositories with DOIs.'
          }
        },
        {
          name: 'published-app-details',
          path: 'published-app-details/:uuid',
          components: {
            stage: PublishedAppDetail,
            navigation: UserNavigation,
          },
          props: {
            stage: true,
          },
          meta: {
            hideSecondaryNav: true,
            title: 'Application Details',
            description: 'Details for an application published to the Pennsieve App Store.',
          },
        },
        {
          name: 'my-analysis',
          path: 'analysis',
          // Workflows first (its Library): what there is to run
          redirect: { name: 'my-workflows' },
          components: {
            stage: MyAnalysis,
            navigation: UserNavigation,
          },
          props: {
            stage: true,
            navigation: true
          },
          meta: {
            hideSecondaryNav: false,
            title: 'My Analysis',
            description: 'Advanced data analysis and visualization tools for your research datasets.'
          },
          // Its sections in the secondary nav and their views as tabs, as in
          // a workspace's Analysis page
          children: [
            {
              name: 'my-notebooks',
              path: 'notebooks',
              component: NotebooksOverview,
              props: true,
              meta: {
                hideSecondaryNav: false,
                title: 'Notebooks',
                description: 'Interactive notebooks on your personal compute nodes.'
              }
            },
            {
              name: 'my-environments',
              path: 'environments',
              component: NotebooksOverview,
              props: { section: 'environments' },
              meta: {
                hideSecondaryNav: false,
                title: 'Environments',
                description: 'The Python and R packages your notebooks run with.'
              }
            },
            {
              // Runs are on the Workflows tab's Live view (and notebooks on
              // the Notebooks tab); old links land there.
              // Runs outside any workspace (the Workflows overview's Live)
              name: 'my-runs',
              path: 'runs',
              component: WorkflowsOverview,
              props: { section: 'runs' },
              meta: {
                hideSecondaryNav: false,
                title: 'Runs',
                description: 'Your workflow runs outside any workspace: going on and before.'
              }
            },
            {
              // Before 'runs/:runId', which would otherwise match 'configure'
              name: 'my-run-configure',
              path: 'runs/configure',
              component: RunDetail,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-runs' },
                title: 'New Run',
                description: 'Run one of your workflows, or a public one, on a personal compute node.'
              }
            },
            {
              name: 'my-run-detail',
              path: 'runs/:runId',
              component: RunDetail,
              props: true,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-runs' },
                title: 'Run',
                description: 'A run outside any workspace.'
              }
            },
            {
              // The apps workflow steps run, and their app.yml
              name: 'my-apps',
              path: 'apps',
              component: AppsOverview,
              meta: {
                hideSecondaryNav: false,
                title: 'Apps',
                description: 'The applications workflow steps run: your own, public ones, and ones shared with you.'
              }
            },
            // The Gallery's old links: its Workflows view is the Workflows
            // tab's Library, its Apps view the Apps tab.
            {
              name: 'my-gallery',
              path: 'gallery',
              redirect: galleryRedirect('my-')
            },
            { path: 'gallery/workflows/:uuid', redirect: (to) => ({ name: 'my-workflow-detail', params: to.params, query: to.query }) },
            { path: 'gallery/apps/manifest-guide', redirect: (to) => ({ name: 'my-application-manifest-guide', query: to.query }) },
            { path: 'gallery/apps/manifest-builder', redirect: (to) => ({ name: 'my-application-manifest-builder', query: to.query }) },
            { path: 'gallery/apps/:uuid', redirect: (to) => ({ name: 'my-application-detail', params: to.params, query: to.query }) },
            {
              // Older still: the Applications tab
              name: 'my-applications',
              path: 'applications',
              redirect: { name: 'my-apps' }
            },
            { path: 'applications/manifest-guide', redirect: { name: 'my-application-manifest-guide' } },
            { path: 'applications/manifest-builder', redirect: (to) => ({ name: 'my-application-manifest-builder', query: to.query }) },
            { path: 'applications/:uuid', redirect: (to) => ({ name: 'my-application-detail', params: to.params }) },
            {
              // Static paths before 'apps/:uuid'
              name: 'my-application-manifest-guide',
              path: 'apps/manifest-guide',
              component: AppManifestGuide,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-apps' },
                title: 'Manifest Guide',
                description: 'The app.yml manifest specification.'
              }
            },
            {
              name: 'my-application-manifest-builder',
              path: 'apps/manifest-builder',
              component: AppManifestBuilder,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-apps' },
                title: 'Manifest Builder',
                description: 'Generate an app.yml manifest for your application.'
              }
            },
            {
              name: 'my-application-detail',
              path: 'apps/:uuid',
              component: ApplicationDetail,
              props: true,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-apps' },
                title: 'Application',
                description: 'An application from the Pennsieve App Store.'
              }
            },
            {
              name: 'my-workflows',
              path: 'workflows',
              component: WorkflowsOverview,
              meta: {
                hideSecondaryNav: false,
                title: 'Workflows',
                description: 'Workflows to run (your own and public ones), and the builder for a new one.'
              }
            },
            {
              name: 'my-workflow-create',
              path: 'workflows/new',
              component: WorkflowBuilder,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-workflows' },
                title: 'New Workflow',
                description: 'Create a workflow of your own, outside any workspace.'
              }
            },
            {
              // After 'workflows/new'
              name: 'my-workflow-detail',
              path: 'workflows/:uuid',
              component: WorkflowBuilder,
              props: true,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-workflows' },
                title: 'Workflow',
                description: 'A workflow of your own, or a public one.'
              }
            },
            {
              name: 'my-compute-nodes',
              path: 'compute-nodes',
              component: ComputeNodesList,
              props: true,
              meta: {
                hideSecondaryNav: false,
                title: 'Compute Nodes',
                description: 'Your personal compute nodes, on AWS accounts you registered. They are private to you.'
              }
            },
            {
              name: 'my-compute-node-management',
              path: 'compute-nodes/:nodeId',
              component: ComputeNodeManagement,
              props: true,
              meta: {
                hideSecondaryNav: false,
                backLink: { name: 'my-compute-nodes' },
                title: 'Compute Node',
                description: 'Configure your personal compute node.'
              }
            }
          ]
        },
        {
          // A notebook session outside any workspace. Like 'run-notebook', its own
          // page rather than a My Analysis tab, so the tab bar doesn't show.
          name: 'my-run-notebook',
          path: 'analysis/notebooks/:runId',
          components: {
            stage: NotebookSession,
            navigation: UserNavigation,
          },
          props: {
            stage: true,
            navigation: true
          },
          meta: {
            hideSecondaryNav: true,
            backLink: { name: 'my-notebooks' },
            title: 'Notebook',
            description: 'An interactive notebook on your personal compute node.'
          }
        },
        {
          // A web app session outside any workspace; see 'run-session'.
          name: 'my-run-session',
          path: 'analysis/sessions/:runId',
          beforeEnter: requireWebAppSessions,
          components: {
            stage: WebAppSession,
            navigation: UserNavigation,
          },
          props: {
            stage: true,
            navigation: true
          },
          meta: {
            hideSecondaryNav: true,
            backLink: { name: 'my-runs' },
            title: 'App',
            description: 'A workflow step that is waiting for you, on your personal compute node.'
          }
        },
        {
          name: 'shared-workspaces',
          path: 'shared-workspaces',
          components: {
            stage: SharedWorkspaces,
            navigation: UserNavigation,
          },
          meta: {
            hideSecondaryNav: true,
            title: 'Shared Workspaces',
            description: 'Workspaces that have been shared with you.'
          }
        },
        {
          name: 'shared-datasets',
          path: 'shared-with-me',
          components: {
            stage: SharedDatasets,
            navigation: UserNavigation,
          },
          meta: {
            hideSecondaryNav: true,
            title: 'Shared With Me',
            description: 'Datasets shared with you from other workspaces.'
          }
        },
        {
          name: 'public-datasets',
          path: 'public-datasets',
          components: {
            stage: PublicDatasetList,
            navigation: UserNavigation,
          },
          meta: {
            hideSecondaryNav: true,
            title: 'Public Datasets',
            description: 'Browse publicly available datasets published to Pennsieve Discover.'
          }
        },
        // Backward-compat: old /my-workspace/shared (and { name: 'shared-with-me' })
        // links now resolve to the Shared Workspaces page.
        {
          name: 'shared-with-me',
          path: 'shared',
          redirect: {
            name: 'shared-workspaces'
          }
        },
        {
          name: 'public-dataset',
          path: 'public/:datasetId',
          components: {
            stage: PublicDatasetDetail,
            navigation: UserNavigation,
          },
          props: {
            stage: true,
          },
          redirect: {
            name: 'public-dataset-overview'
          },
          meta: {
            hideSecondaryNav: false,
            title: 'Public Dataset',
            description: 'Browse a publicly available dataset published to Pennsieve Discover.'
          },
          children: [
            {
              name: 'public-dataset-overview',
              path: 'overview',
              component: PublicDatasetOverview,
            },
            {
              name: 'public-dataset-files',
              path: 'files',
              component: PublicDatasetFiles,
            },
            {
              name: 'public-dataset-file-details',
              path: 'files/details',
              component: PublicDatasetFileDetails,
            },
            {
              name: 'public-dataset-metadata',
              path: 'metadata',
              component: PublicDatasetMetadata,
            },
            {
              name: 'public-dataset-records',
              path: 'metadata/:model',
              component: PublicDatasetRecords,
            },
            {
              name: 'public-dataset-record',
              path: 'metadata/:model/:recordId',
              component: PublicDatasetRecord,
            },
          ]
        },
        // Run archives (download targets). download-service's emails for
        // them link here.
        {
          name: 'my-downloads',
          path: 'downloads',
          components: {
            stage: MyDownloads,
            navigation: UserNavigation,
          },
          props: true,
          meta: {
            hideSecondaryNav: true,
            title: 'Downloads',
            description: 'Results of your runs, ready to download.'
          },
        },
        {
          name: 'my-collections',
          path: 'collections',
          components: {
            stage: MyCollectionsStage,
            navigation: UserNavigation,
          },
          props: true,
          redirect: {
            name: 'collections-list'
          },
          children: [
              {
                  name: 'collections-list',
                  path: 'list',
                  components: {
                      stage: MyCollections,
                      navigation: UserNavigation,
                  },
                  props: true,
                  meta: {
                      hideSecondaryNav: true,
                      title: 'My Collections',
                      description: 'Manage your personal collections and published scientific datasets.'
                  }
                  },
            {
              name: 'collection-details',
              path: ':collectionId',
              components: {
                stage: CollectionDetails,
                navigation: UserNavigation,
              },
              props: {
                stage: (route) => ({
                  collectionId: route.params.collectionId
                }),
                navigation: true,
              },
              meta: {
                hideSecondaryNav: true,
                title: 'Collection Details',
                description: 'View detailed information about a specific collection.'
              }
            }
          ]
        }
        // {
        //   name: 'my-settings',
        //   path: '/my-workspace/settings',
        //   meta: {
        //     hideSecondaryNav: true,
        //     title: 'Settings',
        //     description: 'Manage your account settings and preferences.'
        //   },
        //   components: {
        //     stage: UserDashboard,
        //     navigation: UserNavigation,
        //   },
        //   props: true,
        //   children: [
        //     {
        //       name: 'user-profile',
        //       path: 'profile',
        //       meta: {
        //         title: 'Profile',
        //         description: 'Manage your personal profile information and details.'
        //       },
        //       components: {
        //         stage: UserProfile,
        //         navigation: UserNavigation,
        //       },
        //       props: true
        //     },
        //     {
        //       name: 'user-orcid',
        //       path: 'orcid',
        //       meta: {
        //         title: 'ORCID Integration',
        //         description: 'Connect and manage your ORCID researcher identifier.'
        //       },
        //       components: {
        //         stage: UserProfile,
        //         navigation: UserNavigation,
        //       },
        //       props: true
        //     },
        //     {
        //       name: 'user-github',
        //       path: 'github',
        //       meta: {
        //         title: 'GitHub Integration',
        //         description: 'Connect and manage your GitHub account integration.'
        //       },
        //       components: {
        //         stage: UserProfile,
        //         navigation: UserNavigation,
        //       },
        //       props: true
        //     },
        //     {
        //       name: 'user-api',
        //       path: 'api',
        //       meta: {
        //         title: 'API Keys',
        //         description: 'Manage your API keys and access tokens.'
        //       },
        //       components: {
        //         stage: UserProfile,
        //         navigation: UserNavigation,
        //       },
        //       props: true
        //     }
        //   ]
        // },
        // {
        //   name: 'data-publishing',
        //   path: '/my-workspace/publishing',
        //   components: {
        //     stage: DataPublishingDashboard,
        //     navigation: UserNavigation,
        //   },
        //   props: true,
        //   meta: {
        //     hideSecondaryNav: true,
        //     title: 'Data Publishing',
        //     description: 'View and manage your data publishing dashboard and submissions.'
        //   }
        // },
        // {
        //   name: 'open-repositories',
        //   path: '/my-workspace/open-repositories',
        //   components: {
        //     stage: UserProfile,  // Using UserProfile as placeholder for now
        //     navigation: UserNavigation,
        //   },
        //   props: true,
        //   meta: {
        //     hideSecondaryNav: true,
        //     title: 'Open Repositories',
        //     description: 'Browse and access open research repositories and datasets.'
        //   }
        // },
        // {
        //   name: 'dataset-proposals',
        //   path: '/my-workspace/dataset-proposals',
        //   components: {
        //     stage: UserProfile,  // Using UserProfile as placeholder for now
        //     navigation: UserNavigation,
        //   },
        //   props: true,
        //   meta: {
        //     hideSecondaryNav: true,
        //     title: 'Dataset Proposals',
        //     description: 'Submit and manage your dataset proposals and requests.'
        //   }
        // },
        // {
        //   name: 'my-repositories',
        //   path: '/my-workspace/repositories',
        //   components: {
        //     stage: UserProfile,  // Using UserProfile as placeholder for now
        //     navigation: UserNavigation,
        //   },
        //   props: true,
        //   meta: {
        //     hideSecondaryNav: true,
        //     title: 'My Repositories',
        //     description: 'View and manage your personal research repositories.'
        //   }
        // },
        // {
        //   name: 'shared-with-me',
        //   path: '/my-workspace/shared',
        //   components: {
        //     stage: SharedWithMe,
        //     navigation: UserNavigation,
        //   },
        //   props: true,
        //   meta: {
        //     hideSecondaryNav: true,
        //     title: 'Shared with Me',
        //     description: 'Access datasets and resources that have been shared with you.'
        //   }
        // }
      ]
    },
    {
      path: '/github-redirect',
      components: {
        page: Redirect
      },
      children: [
        {
          name: 'github-redirect',
          path: '',
          components: {
            stage: GitHubRedirect
          }
        },
      ],
    },
    {
      path: '/orcid-redirect',
      components: {
        page: Redirect
      },
      children: [
        {
          name: 'orcid-redirect',
          path: '',
          components: {
            stage: ORCIDRedirect
          }
        },
      ],
    },
    {
      name: 'viewer',
      path: '/:orgId/datasets/:datasetId/viewer/:fileId',
      components: {
        page: Viewer
      },
      props: true
    },
    {
      name: "create-account",
      path: "/sign-up",
      components: {
        page: CreateAccount
      },
      props: true,
    },
    {
      path:'/:orgId/welcome/terms-of-service',
      name:'terms-of-service',
      components: {
          page: TermsOfService
      },
    },
    // {
    //   path: "/:orgId/pennsieve",
    //   name: "about-pennsieve",
    //   components: {
    //     page: AboutPennsieve,
    //     navigation: BfNavigation
    //   },
    //   props: true,
    //   redirect: {
    //     name: 'info'
    //   },
    //   children: [
    //
    //     {
    //       name: 'support',
    //       path: 'support',
    //       components: {
    //         stage: GettingHelpStage
    //       }
    //     },
    //     {
    //       name: 'info',
    //       path: 'info',
    //       components: {
    //         stage: PennsieveInfo
    //       }
    //     },
    //     {
    //       name: 'developer-tools',
    //       path: 'developer',
    //       components: {
    //         stage: DeveloperTools
    //       }
    //     },
    //   ]
    // },
    // /**
    //  * Welcome Org routes
    //  */
    // {
    //   path: '/:orgId/overview',
    //   name: 'user-overview',
    //   components: {
    //     page: WelcomePage,
    //     navigation: BfNavigation
    //   },
    //   props: {
    //     page: true,
    //     navigation: true,
    //   },
    //   redirect: {
    //     name: 'submit'
    //   },
    //   children: [
    //
    //     // {
    //     //   name: 'my-settings-container',
    //     //   path: '/:orgId/profile',
    //     //   components: {
    //     //     stage: MySettingsContainer
    //     //   }
    //     // },
    //     {
    //       name: 'welcome',
    //       path: 'welcome',
    //       components: {
    //         stage: WelcomeInfo
    //       }
    //     },
    //     {
    //       name: 'submit',
    //       path: '/:orgId/submit',
    //       components: {
    //         stage: SubmitDatasets
    //       }
    //     },
    //   ],
    // },

    {
      path: '/:orgId',
      redirect: {
        name: 'datasets-list',
      }
    },
    // Archives from download-service, per workspace. Download emails link
    // here.
    {
      path: '/:orgId/downloads',
      components: {
        page: Downloads,
        navigation: BfNavigation
      },
      children: [
        {
          name: 'workspace-downloads',
          path: '',
          components: {
            stage: WorkspaceDownloads
          }
        },
      ],
      props: true
    },
    /**
     * Workspace Insights — chat-centric dashboard
     */
    {
      path: '/:orgId/insights',
      name: 'workspace-insights',
      components: {
        page: WorkspaceOverviewView,
        navigation: BfNavigation,
        navigationSecondary: BfNavigationSecondary,
      },
      props: {
        page: true,
        navigation: true,
        navigationSecondary: true,
      },
      meta: {
        hideSecondaryNav: true,
        title: 'Insights',
        description: 'Workspace metrics and AI assistant.',
      },
    },
    /**
     * Datasets routes
     */
    {
      path: '/:orgId/datasets',
      name: 'workspace-datasets',
      components: {
        page: Datasets,
        navigation: BfNavigation,
        navigationSecondary: BfNavigationSecondary,
      },
      props: {
        page: true,
        navigation: true,
        navigationSecondary: true,
      },
      meta: { hideSecondaryNav: false },
      redirect: {
        name: 'datasets-list',
      },
      children: [

        {
          name: 'datasets-list',
          path: '',
          components: {
            stage: BfDatasetList,
            stageHeader:DatasetListHeader,
          },
          props: true,
          meta: { hideSecondaryNav: true},
        },
        {
          name: 'dataset-overview-redirect',
          path: ':datasetId',
          redirect: {
            name: 'dataset-overview'
          }
        },
        {
          name: 'dataset-overview',
          path: ':datasetId/overview',
          components: {
            stage: DatasetOverview,
          },
          props: {
            stage: true,
          },
          meta: {
            breadcrumbs: [
              { name: "Overview", current: true }
            ]
          }
        },
        {
          name: 'dataset-files-wrapper',
          path: ':datasetId/files',
          components: {
            stageHeader: SecondaryPageHeaderFiles,
            stage: DatasetFilesView 
          },
          props: {
            stage: true,
          },
          meta: {
            breadcrumbs: [
              { name: "Files", current: true }
            ]
          },
          children: [
            {
              name: 'dataset-files',
              path: '',
              components: {
                stage: BfDatasetFiles
              },
              props: {
                stage: true,
              },
              meta: { 
                helpSection: 'files-tab',
                breadcrumbs: [
                  { name: "Files", current: true }
                ]
              },
            },
            {
              name: 'collection-files',
              path: ':fileId',
              components: {
                stage: BfDatasetFiles
              },
              props: {
                stage: true,
              },
              meta: {
                breadcrumbs: [
                  { name: "Files", to: "dataset-files" },
                  { name: "Collection", current: true }
                ]
              },
            },
            {
              name: 'file-record',
              path: ':fileId/details',
              components: {
                stage: FileDetails
              },
              meta: { 
                showBackToFiles: true,
                breadcrumbs: [
                  { name: "Files", to: "dataset-files" },
                  { name: "File Details", current: true }
                ]
              },
              props: {
                stage: true,
              },
            },
          ]

        },
        {
          name: 'dataset-publishing',
          path: ':datasetId/publishing',
          components: {
            stageHeader: DatasetPublishingHeader,
            stage: DatasetPublishingView
          },
          redirect: {
            name: 'publication-settings'
          },
          props: {
            stage: true,
          },
          children: [
            {
              name: 'publication-settings',
              path: 'settings',
              components: {
                stage: PublicationSettingsPage
              },
              props: {
                stage: true
              }
            },
            {
              name: 'publication-status',
              path: 'status',
              components: {
                stage: PublicationStatusPage
              },
              props: {
                stage: true
              }
            },
          ]
        },
        {
          name: 'dataset-settings',
          path: ':datasetId/settings',
          components: {
            stageHeader: DatasetSettingsHeader,
            stage: DatasetSettingsView,
          },
          redirect: {
            name: 'dataset-settings-general'
          },
          props: {
            stage: true,
          },
          children: [
            {
              name: 'dataset-settings-general',
              path: '',
              components: {
                stage: BfDatasetSettings
              },
              props: {
                stage: true
              }
            },
            {
              name: 'integrations-settings',
              path: 'integrations',
              components: {
                stage: DatasetIntegrationsSettings
              },
              props: {
                stage: true
              }
            },
            {
              name: 'dataset-notifications-settings',
              path: 'notifications',
              components: {
                stage: DatasetNotificationSubscriptions
              },
              props: {
                stage: () => ({ scope: 'dataset' })
              }
            },
          ]
        },
        {
          name: 'dataset-permissions',
          path: ':datasetId/permissions',
          components: {
            stageHeader: DatasetPermissionsHeader,
            stage: DatasetPermissionsView
          },
          redirect: {
            name: 'user-permissions'
          },
          props: {
            stage: true,
          },
          meta: {
            breadcrumbs: [
              { name: "Permissions", current: true }
            ]
          },
          children: [
            {
              name: 'user-permissions',
              path: 'user',
              components: {
                stage: DatasetPermissions
              },
              props: {
                stage: true
              },
              meta: {
                breadcrumbs: [
                  { name: "Permissions", to: "dataset-permissions" },
                  { name: "User Permissions", current: true }
                ]
              }
            },
            {
              name: 'embargo-permissions',
              path: 'embargo',
              components: {
                stage: EmbargoedPermissions
              },
              props: {
                stage: true
              },
              meta: {
                breadcrumbs: [
                  { name: "Permissions", to: "dataset-permissions" },
                  { name: "Embargo Permissions", current: true }
                ]
              }
            },
          ]
        },
        {
          name: 'metadata',
          path: ':datasetId/metadata',
          components: {
            stageHeader: DatasetMetadataHeader,
            stage: DatasetMetadataView
          },
          props: {
            stage: true,
            stageHeader: true
          },
          // Metadata lands on Models (the schema/structure entry point) rather
          // than Records (the deeper data-entry activity).
          redirect: {
            name: 'models-list'
          },
          children: [
            {
              path: 'records',
              name: 'records',
              props: {
                stage: true
              },
              components: {
                stage: DatasetMetadataRecordsView
              },
              redirect: {
                name: 'records-list'
              },
              children: [
                {
                  path: '',
                  name: 'records-list',
                  components: {
                    stage: RecordsEmptyState
                  },
                  props: {
                    stage: true
                  },
                  beforeEnter: async (to, from, next) => {
                    try {
                      // Import the metadata store
                      const { useMetadataStore } = await import('@/stores/metadataStore.js')
                      const metadataStore = useMetadataStore()
                      
                      // Fetch models for this dataset
                      await metadataStore.fetchModels(to.params.datasetId)
                      
                      // Get the first model if available
                      if (metadataStore.models && metadataStore.models.length > 0) {
                        const firstModel = metadataStore.models[0].model || metadataStore.models[0]
                        if (firstModel && firstModel.id) {
                          // Redirect to the first model's records
                          next({
                            name: 'model-records-search',
                            params: {
                              orgId: to.params.orgId,
                              datasetId: to.params.datasetId,
                              modelId: firstModel.id
                            }
                          })
                          return
                        }
                      }
                      
                      // If no models exist, continue to records page
                      next()
                    } catch (error) {
                      console.error('Error redirecting to records:', error)
                      next()
                    }
                  }
                },
                {
                  path: ':modelId/search',
                  name: 'model-records-search',
                  props: true,
                  meta: { 
                    backLink: {name: "Records", to: "records"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Records", current: true }
                    ]
                  },
                  components: {
                    stage: ListRecords
                  }
                },
                {
                  path: ':modelId/create',
                  name: 'create-record',
                  props: true,
                  meta: { 
                    backLink: {name: "Records", to: "model-records-search"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Records", to: "model-records-search" },
                      { name: "Create Record", current: true }
                    ]
                  },
                  components: {
                    stage: RecordSpecGenerator
                  }
                },
                {
                  path: ':modelId/:recordId/update',
                  name: 'update-record',
                  props: true,
                  meta: { 
                    backLink: {name: "Record Details", to: "record-details"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Records", to: "model-records-search" },
                      { name: "Record Details", to: "record-details" },
                      { name: "Update Record", current: true }
                    ]
                  },
                  components: {
                    stage: RecordSpecGenerator
                  }
                },
                {
                  path: ':modelId/:recordId',
                  name: 'record-details',
                  props: route => ({ ...route.params, ...route.query }),
                  meta: { 
                    backLink: {name: "Records", to: "model-records-search"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Records", to: "model-records-search" },
                      { name: "Record Details", current: true }
                    ]
                  },
                  components: {
                    stage: RecordSpecViewer
                  }
                }
              ]
            },
            {
              path: 'record/:modelId/:instanceId',
              name: 'metadata-record',
              props: true,
              meta: {
                backLink: {name: "Records", to: "records"},
                headerAux: true
              },
              components: {
                stage: ConceptInstance
              }
            },
            {
              path: 'record/:modelId/:instanceId/edit',
              name: 'metadata-record-edit',
              props: true,
              meta: {
                backLink: {name: "Records", to: "metadata-record"},
                headerAux: true
              },
              components: {
                stage: InstanceEdit
              }
            },
            {
              path: 'models',
              name: 'models',
              props: {
                stage: true
              },
              components: {
                stage: DatasetMetadataModelsView
              },
              redirect: {
                name: 'models-list'
              },
              children: [
                {
                  path: 'list',
                  name: 'models-list',
                  props: true,
                  meta: {
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Models", current: true }
                    ]
                  },
                  components: {
                    stage: ModelList
                  }
                },
                {
                  path: 'details/:modelId',
                  name: 'model-details',
                  props: true,
                  meta: { 
                    backLink: {name: "Models", to: "models-list"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Models", to: "models-list" },
                      { name: "Model Details", current: true }
                    ]
                  },
                  components: {
                    stage: ModelSpecViewer
                  }
                },
                {
                  path: 'details/:modelId/edit',
                  name: 'model-edit',
                  props: route => ({
                    modelId: route.params.modelId,
                    datasetId: route.params.datasetId,
                    orgId: route.params.orgId
                  }),
                  meta: { 
                    backLink: {name: "Models", to: "models-details"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Models", to: "models-list" },
                      { name: "Model Details", to: "model-details" },
                      { name: "Edit Model", current: true }
                    ]
                  },
                  components: {
                    stage: ModelSpecGenerator
                  }
                },
                {
                  path: 'new',
                  name: 'new-model',
                  props: true,
                  meta: { 
                    backLink: {name: "Models", to: "models-list"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Models", to: "models-list" },
                      { name: "Create Model", current: true }
                    ]
                  },
                  components: {
                    stage: ModelSpecGenerator
                  }
                },
                {
                  path: 'fromTemplate',
                  name: 'new-model-from-template',
                  props: true,
                  meta: { 
                    backLink: {name: "Models", to: "models-list"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Models", to: "models-list" },
                      { name: "Template Gallery", current: true }
                    ]
                  },
                  components: {
                    stage: TemplateGallery
                  }
                },
                {
                  path: 'templates/:templateId',
                  name: 'template-details',
                  props: route => ({
                    templateId: route.params.templateId,
                    orgId: route.params.orgId,
                    isTemplate: true
                  }),
                  meta: { 
                    backLink: {name: "Template Gallery", to: "new-model-from-template"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Models", to: "models-list" },
                      { name: "Template Gallery", to: "new-model-from-template" },
                      { name: "Template Details", current: true }
                    ]
                  },
                  components: {
                    stage: ModelSpecViewer
                  }
                },
                {
                  path: 'templates/:templateId/edit',
                  name: 'template-edit',
                  props: route => ({
                    templateId: route.params.templateId,
                    orgId: route.params.orgId,
                    isTemplate: true
                  }),
                  meta: { 
                    backLink: {name: "Template Details", to: "template-details"},
                    breadcrumbs: [
                      { name: "Metadata", to: "metadata" },
                      { name: "Models", to: "models-list" },
                      { name: "Template Gallery", to: "new-model-from-template" },
                      { name: "Template Details", to: "template-details" },
                      { name: "Edit Template", current: true }
                    ]
                  },
                  components: {
                    stage: ModelSpecGenerator
                  }
                },
              ]
            },
            {
              path: 'relationships',
              name: 'relationships',
              props: {
                stage: true
              },
              components: {
                stage: RelationshipTypes
              },
              meta: {
                breadcrumbs: [
                  { name: "Metadata", to: "metadata" },
                  { name: "Relationships", current: true }
                ]
              }
            },
            // {
            //   path: 'graph',
            //   name: 'graph',
            //   props: {
            //     stage: true
            //   },
            //   components: {
            //     stage: GraphBrowse2
            //   },
            //   meta: {
            //     breadcrumbs: [
            //       { name: "Metadata", to: "metadata" },
            //       { name: "Schema", current: true }
            //     ]
            //   }
            // },
            {
              path: 'explore',
              name: 'explore',
              props: {
                stage: true
              },
              components: {
                stage: () => import('@/components/datasets/explore/GraphExplorer/GraphExplorer.vue')
              },
              meta: {
                breadcrumbs: [
                  { name: "Metadata", to: "metadata" },
                  { name: "Explore", current: true }
                ]
              }
            }
          ]
        },
        {
          name: 'dataset-activity',
          path: ':datasetId/activity',
          components: {
            stageHeader: DatasetActivityHeader,
            stage: DatasetActivityView
          },
          redirect: {
            name: 'activity-log'
          },
          props: {
            stage: true,
          },
          meta: {
            breadcrumbs: [
              { name: "Activity", current: true }
            ]
          },
          children: [
            {
              name: 'activity-log',
              path: 'logs',
              components: {
                stage: DatasetActivityLog
              },
              props: {
                stage: true
              },
              meta: {
                breadcrumbs: [
                  { name: "Activity", to: "dataset-activity" },
                  { name: "Activity Log", current: true }
                ]
              }
            },
            {
              name: 'upload-manifests',
              path: 'manifests',
              components: {
                stage: DatasetManifests
              },
              props: {
                stage: true
              },
              meta: {
                breadcrumbs: [
                  { name: "Activity", to: "dataset-activity" },
                  { name: "Upload Manifests", current: true }
                ]
              }
            },
          ]
        },
      ]
    },
    {
      // Org-level resources hub — same shared catalogs as the MyWorkspace
      // version (the content is global), reachable from the workspace nav.
      path: '/:orgId/resources',
      components: {
        page: WorkspaceResources,
        navigation: BfNavigation
      },
      props: true,
      children: [
        {
          name: 'workspace-resources',
          path: '',
          components: {
            stage: ResourcesList
          },
          props: true
        },
        {
          name: 'workspace-cde-catalog',
          path: 'cde-catalog',
          components: {
            stage: CdeGallery
          },
          props: true
        },
        {
          name: 'workspace-ontology-browser',
          path: 'ontology-browser',
          components: {
            stage: OntologyBrowser
          },
          props: true
        },
        {
          name: 'workspace-reference-catalog',
          path: 'reference-data',
          components: {
            stage: ReferenceCatalog
          },
          props: true
        }
      ]
    },
    {
      name: "people",
      path: '/:orgId/people',
      components: {
        page: People,
        navigation: BfNavigation
      },
      children: [
        {
          name: 'people-list',
          path: '',
          components: {
            stage: PeopleList
          }
        },
      ],
      props: true
    },
    {
      path: '/:orgId/teams',
      components: {
        page: Teams,
        navigation: BfNavigation
      },
      children: [
        {
          name: 'teams-list',
          path: '',
          components: {
            stage: TeamsList
          }
        },
        {
          name: 'team-members-list',
          path: ':id',
          components: {
            stage: TeamMembersList
          }
        },

      ],
      props: true
    },
    /**
     * Publishing routes
     */
    {
      name: 'publishing',
      path: '/:orgId/publishing',
      redirect: {
        name: PublicationTabs.REVIEW
      },
      components: {
        page: Publishing,
        navigation: BfNavigation
      },
      children: [
        {
          name: PublicationTabs.REVIEW,
          path: PublicationTabs.REVIEW,
          components: {
            stage: PublishingDatasetsList
          },
          props: {
            stage: {
              publicationStatus: [PublicationStatus.REQUESTED, PublicationStatus.ACCEPTED, PublicationStatus.FAILED],
            }
          }
        },
        {
          name: PublicationTabs.PUBLISHED,
          path: PublicationTabs.PUBLISHED,
          components: {
            stage: PublishingDatasetsList
          },
          props: {
            stage: {
              publicationStatus: [PublicationStatus.COMPLETED],
            }
          }
        },
        {
          name: PublicationTabs.REJECTED,
          path: PublicationTabs.REJECTED,
          components: {
            stage: PublishingDatasetsList
          },
          props: {
            stage: {
              publicationStatus: [PublicationStatus.REJECTED],
            }
          }
        },
        {
          name: PublicationTabs.PROPOSED,
          path: PublicationTabs.PROPOSED,
          components: {
            stage: PublishingProposalsList
          },
          props: {
            stage: {
              publicationStatus: [PublicationStatus.PROPOSED],
            }
          }
        }
      ],
      props: true
    },
    {
      name: 'analysis',
      path: '/:orgId/analysis',
      components: {
        page: Analysis,
        navigation: BfNavigation,
        // The sections (Workflows, Notebooks, Apps, Compute Nodes), as a
        // dataset's; the page's tabs are each section's views.
        navigationSecondary: AnalysisNavigationSecondary
      },
      meta: { hideSecondaryNav: false },
      // Workflows first (its Library): what there is to run
      redirect: {
        name: 'workflows'
      },
      props: true,
      children: [
        {
          // Library (the workflows), Live (their runs) and Builder
          name: 'workflows',
          path: 'workflows',
          components: {
            stage: WorkflowsOverview,
          }
        },
        {
          name: 'workflow-create',
          path: 'workflows/new',
          components: {
            stage: WorkflowBuilder,
          }
        },
        {
          // A workflow's page, under the Workflows tab (after 'workflows/new')
          name: 'workflow-detail',
          path: 'workflows/:uuid',
          components: {
            stage: WorkflowBuilder,
          },
          props: {
            stage: true
          }
        },
        {
          // Runs are on the Workflows tab's Live view (and notebooks on the
          // Notebooks tab); old links land there.
          // Runs: the workflow runs going on and before (the Workflows
          // overview's Live); the workflows themselves are under Workflows
          name: 'runs',
          path: 'runs',
          components: {
            stage: WorkflowsOverview,
          },
          props: {
            stage: { section: 'runs' }
          }
        },
        {
          name: 'notebooks',
          path: 'notebooks',
          components: {
            stage: NotebooksOverview,
          }
        },
        {
          // Environments: the packages notebooks run with (the Notebooks
          // overview's environments; a resource, as workflows and apps are)
          name: 'environments',
          path: 'environments',
          components: {
            stage: NotebooksOverview,
          },
          props: {
            stage: { section: 'environments' }
          }
        },
        {
          name: 'run-configure',
          path: 'runs/configure',
          components: {
            stage: RunDetail,
          }
        },
        {
          name: 'run-detail',
          path: 'runs/:runId',
          components: {
            stage: RunDetail,
          },
          props: {
            stage: true
          }
        },
        {
          name: 'activity',
          path: 'activity',
          components: {
            stage: ActivityMonitor,
          }
        },
        {
          name: 'integrations',
          path: 'integrations',
          components: {
            stage: IntegrationsList,
          },
          props: true
        },
        {
          name: 'webhooks',
          path: 'webhooks',
          components: {
            stage: WebhooksList,
          },
          props: true
        },
        {
          // The apps workflow steps run, and their app.yml
          name: 'apps',
          path: 'apps',
          components: {
            stage: AppsOverview,
          }
        },
        // The Gallery's old links: its Workflows view is the Workflows tab's
        // Library, its Apps view the Apps tab.
        {
          name: 'gallery',
          path: 'gallery',
          redirect: galleryRedirect()
        },
        { path: 'gallery/workflows/:uuid', redirect: (to) => ({ name: 'workflow-detail', params: to.params, query: to.query }) },
        { path: 'gallery/apps/manifest-guide', redirect: (to) => ({ name: 'application-manifest-guide', params: to.params, query: to.query }) },
        { path: 'gallery/apps/manifest-builder', redirect: (to) => ({ name: 'application-manifest-builder', params: to.params, query: to.query }) },
        { path: 'gallery/apps/:uuid', redirect: (to) => ({ name: 'application-detail', params: to.params, query: to.query }) },
        {
          // Older still: the Applications tab
          name: 'applications',
          path: 'applications',
          redirect: (to) => ({ name: 'apps', params: to.params })
        },
        { path: 'applications/manifest-guide', redirect: (to) => ({ name: 'application-manifest-guide', params: to.params }) },
        { path: 'applications/manifest-builder', redirect: (to) => ({ name: 'application-manifest-builder', params: to.params, query: to.query }) },
        { path: 'applications/:uuid', redirect: (to) => ({ name: 'application-detail', params: to.params }) },
        {
          // Static paths before 'apps/:uuid'
          name: 'application-manifest-guide',
          path: 'apps/manifest-guide',
          components: {
            stage: AppManifestGuide,
          }
        },
        {
          name: 'application-manifest-builder',
          path: 'apps/manifest-builder',
          components: {
            stage: AppManifestBuilder,
          }
        },
        {
          name: 'application-detail',
          path: 'apps/:uuid',
          components: {
            stage: ApplicationDetail,
          },
          props: {
            stage: true
          }
        },
        {
          name: 'compute-nodes',
          path: 'compute-nodes',
          components: {
            stage: ComputeNodesList
          },
          props: true
        },
        {
          name: 'compute-node-management',
          path: 'compute-nodes/:nodeId',
          components: {
            stage: ComputeNodeManagement
          },
          props: true
        }
      ]
    },

    {
      path: '/:orgId/settings',
      components: {
        page: Settings,
        navigation: BfNavigation
      },
      redirect: {
        name: 'workspace-settings-overview'
      },
      children: [
        {
          name: 'workspace-settings-overview',
          path: '',
          components: {
            stage: OrgSettings
          }
        },
        {
          name: 'workspace-general',
          path: 'general',
          components: {
            stage: () => import('../components/OrgSettings/GeneralSettingsPage.vue')
          },
          beforeEnter: requireAdminRights
        },
        {
          name: 'workspace-dataset-statuses',
          path: 'dataset-statuses',
          components: {
            stage: () => import('../components/OrgSettings/DatasetStatusesPage.vue')
          },
          beforeEnter: requireAdminRights
        },
        {
          name: 'workspace-data-use-agreements',
          path: 'data-use-agreements',
          components: {
            stage: () => import('../components/OrgSettings/DataUseAgreementsPage.vue')
          },
          beforeEnter: requireAdminRights
        },
        {
          name: 'workspace-usage-analytics',
          path: 'usage',
          components: {
            stage: () => import('../components/OrgSettings/UsageAnalyticsPage.vue')
          },
          beforeEnter: requireAdminRights
        },
        {
          name: 'workspace-storage-nodes',
          path: 'storage-nodes',
          components: {
            stage: () => import('../components/OrgSettings/StorageNodesPage.vue')
          },
          beforeEnter: requireAdminRights
        },
        {
          name: 'workspace-notifications',
          path: 'notifications',
          components: {
            stage: () => import('../components/notifications/NotificationSubscriptions.vue')
          }
        },
      ],
      props: true
    },

    {
      path: '/invitation',
      name: 'invitation',
      components: {
        page: Invite
      },
      children: [
        {
          name: 'setup-profile-accept',
          path: 'accept/:username/:password',
          components: {
            stage: SetupProfile
          }
        },
        {
          name: 'complete-profile-accept',
          path: 'complete/:username/:password',
          components: {
            stage: SetupProfile
          }
        },
        {
          name: 'federated-sign-up',
          // No workspace needed: a new ORCID sign-up may not belong to one yet
          path: '/welcome/federated-sign-up',
          alias: '/:orgId/welcome/federated-sign-up',
          components: {
            stage: SetupFederatedLogin
          }
        },
        {
          name: 'verify-account',
          path: 'verify/:username/:password',
          components: {
            stage: FinalizeAccount
          }
        },
      ]
    },



    {
      name: 'password',
      path: '/password',
      components: {
        page: ResetPassword
      },
      props: {
        page: (route) => {
          return { resetToken: route.query.resetToken }
        }
      }
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      components: {
        page: NotFound,
      },
      redirect: {
        name: 'page-not-found'
      },
      children: [
        {
          name: 'page-not-found',
          path: '',
          components: {
            stage: PS404
          }
        },
      ],
      props: true
    },



  ],
});

/**
 * Store last visited collection ID
 */
router.beforeEach((to, from, next) => {
  if (from.params.fileId && from.params.fileId.startsWith("N:collection:")) {
    previousCollection = from.params.fileId; 
  }
  next();
});

/**
 * function to get most recent collection id
 */
export function getPreviousCollection() {
  return previousCollection;
}


export default router;
