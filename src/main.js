
import { createApp} from "vue";
import App from "./App.vue";
import ElementPlus  from "element-plus"
import router from "./router";
import store from "./store";
import striptags from 'striptags';
import Cookies from 'js-cookie'
import * as siteConfig from '@/site-config/site.json'
import { VueReCaptcha } from 'vue-recaptcha-v3'
import AWSConfig from './utils/aws-exports.js'
// import { ElMessage } from 'element-plus'
import VueClipboard from 'vue3-clipboard'
import { initAnalytics } from './utils/analytics'
import ClickOutside from './utils/ClickOutsideDirective'; // Adjust the import path according to your project structure

// Import Element Plus CSS manually to ensure proper theming
import 'element-plus/dist/index.css'
import '@pennsieve/notebooks/style.css'

// Need to import CSS specifically because we are only using the component API.
// https://element-plus.org/en-US/guide/quickstart.html#manually-import
import { Amplify } from "aws-amplify"
// import 'element-plus/es/components/message/style/index';
import { CookieStorage } from 'aws-amplify/utils';
import { cognitoUserPoolsTokenProvider } from 'aws-amplify/auth/cognito';
import {fetchAuthSession} from "aws-amplify/auth";
import {useGetProfileAndOrg} from "@/composables/useGetProfileAndOrg";
import {useGetToken} from "@/composables/useGetToken";
import {useGetPrimaryData} from "@/composables/useGetPrimaryData";
import {path} from "ramda";
import {useSendXhr} from "@/mixins/request/request_composable";
import EventBus from "@/utils/event-bus";
import {checkIsSubscribed} from "@/composables/useCheckTerms";
import {useSwitchWorkspace} from "@/composables/useSwitchWorkspace";
import { isFeatureEnabled } from '@/utils/features'
import { loginQuery } from '@/utils/auth-redirect'
import { needsFederatedSetup } from '@/utils/federated-profile'
import { createPinia } from 'pinia'
import { useDuckDBStore } from '@/stores/duckdbStore'

import { createRealtime } from '@/realtime'
import { setupAppNotebooks } from '@/notebooks/setupAppNotebooks'

Amplify.configure(AWSConfig)

cognitoUserPoolsTokenProvider.setKeyValueStorage(
    new CookieStorage({
            domain: siteConfig.app_domain
        }
    ));


const app = createApp(App)

app.directive('click-outside', ClickOutside)

app.use(store);

const pinia = createPinia()
app.use(pinia)

// Provide DuckDB store for @pennsieve-viz/core components
// Pre-initialize to ensure db is ready before components mount
const duckdbStore = useDuckDBStore()
duckdbStore.initDuckDB().catch(err => {
  console.warn('DuckDB pre-initialization failed (will retry on first use):', err)
})
app.provide('duckdb', duckdbStore)

app.use(ElementPlus)

//Import Dashboard

app.use(VueClipboard, {
    autoSetContainer: true,
    appendToBody: true,
})

app.use(VueReCaptcha, {
    siteKey: siteConfig.reCAPTCHASiteKey,
    loaderOptions: {
        autoHideBadge: true,
        explicitRenderParameters: {
            badge: 'bottomright'
        }
    },
  })

app.use(router);

// GA4: per-environment measurement id, page views sent from the router
// (SPA navigations are invisible to gtag's automatic pageview) with
// identifiers stripped from the path. Empty id = disabled.
initAnalytics(router, siteConfig.googleAnalytics)

// The notebooks' host: endpoints, tokens, and the workspace as their scope.
setupAppNotebooks({ siteConfig, store, router, realtime: () => app.config.globalProperties.$realtime });
app.mount("#app");

app.config.globalProperties.$sanitize = (html, allowedTags=['br']) => striptags(html, allowedTags)
app.config.globalProperties.$message = ElMessage;
// Live updates: the AppSync Event API where the site config has `realtime`,
// otherwise Pusher (see src/realtime).
app.config.globalProperties.$realtime = createRealtime(siteConfig);


// Top level routes allowList
const topLevelRoutes = [
    'datasets-list',
    'people-list',
    'teams-list',
    'analysis',
    'settings',
    'my-settings-container'
]

// Users should be able to access the following routes without authentication
const allowList = [
    'password',
    'welcome',
    'login',
    'setup-profile',
    'setup-profile-accept',
    'complete-profile-accept',
    'verify-account',
    'welcome-to-pennsieve',
    'docs-login',
    'jupyter-login',
    'create-account'
]

// Routes that don't require organization context
const userRoutes = [
    'publishing',
    'my-workspace',
    'my-settings',
    'user-profile',
    'user-orcid',
    'user-github',
    'user-api',
    'data-publishing',
    'data-publishing-dashboard',
    'my-workspaces',
    'my-repositories',
    'shared-with-me',
    'federated-sign-up'
]

router.beforeEach(async (to, from, next) => {

    // ==== CHECK FOR TOKEN ====
    // Get token from Amplify -- don't use useGetToken as there are cases
    // where we want to not re-direct even if no token is available
    let token = null
    try {
        const session = await fetchAuthSession();
        token = session?.tokens?.accessToken?.toString();
    } catch (err) {
        // Expired refresh token or other auth error — treat as unauthenticated
        console.warn('Session check failed:', err.message)
    }

    // If there is no token and route is not on the un-authenticated list --> redirect to login
    if (!token && !(allowList.indexOf(to.name) >= 0)) {
        if (isFeatureEnabled('inAppLogin')) {
            return next({ name: 'login', query: loginQuery(to.fullPath) })
        }
        window.location.replace(siteConfig.discoverAppUrl)
    }

    const savedOrgId = Cookies.get('preferred_org_id')
    
    // Check if this is a user-specific route (no organization context needed)
    const isUserRoute = userRoutes.indexOf(to.name) >= 0

    if (to.name === 'home' && token && savedOrgId) {
        // Special case for 'home' page; if previously logged in, and session stored, then
        // forward to dataset listing page for the organization.

        next(`/${savedOrgId}/datasets`)
    } else if (allowList.indexOf(to.name) >= 0) {
        // ==== Support Unauthenticated Access for AllowList Routes including 'home' ====
        next()
    } else if (isUserRoute) {
        // ==== USER-SPECIFIC ROUTES (no org context needed) ====
        // Only get Profile if not already fetched
        if (Object.keys(store.getters.profile).length === 0) {
            await useGetProfileAndOrg(store)
                .catch(err => {
                    console.error('Error loading profile:', err)
                    EventBus.$emit('toast', {
                        detail: {
                            type: 'error',
                            msg: 'Unable to load user profile. Please try refreshing the page.'
                        }
                    })
                })
        }
        if (needsFederatedSetupRedirect(to)) {
            return next({ name: 'federated-sign-up' })
        }
        next()
    } else {

        // ==== GOING TO AUTHENTICATED PAGE WITH ORG CONTEXT ====
        // ==== GET PROFILE/ORGS AND CHECK PREFERRED ORG ====
        
        // Check if profile needs to be fetched
        const profileExists = Object.keys(store.getters.profile).length > 0
        
        if (!profileExists) {
            // First load - fetch everything
            await useGetProfileAndOrg(store)
                .then(async () => {
                    await checkActiveOrg(to)
                    
                    // If this is a direct navigation to a specific org, switch session first
                    const routeOrgId = to.params.orgId
                    if (routeOrgId) {
                        try {
                            const token = await useGetToken()
                            const switchOrgUrl = `${siteConfig.apiUrl}/session/switch-organization?organization_id=${routeOrgId}&api_key=${token}`
                            await useSendXhr(switchOrgUrl, {method: 'PUT'})
                            console.log(`Successfully switched session to organization: ${routeOrgId}`)
                        } catch (err) {
                            console.warn('Failed to switch organization session on first load:', err)
                        }
                    }
                    
                    return store.dispatch('setActiveOrgSynced')
                })
                .then(() => {
                    return useGetPrimaryData()
                }).catch(err => {
                    console.error('Error during workspace initialization:', err)
                    EventBus.$emit('toast', {
                        detail: {
                            type: 'error',
                            msg: 'There was an issue loading workspace data. Some features may be unavailable.'
                        }
                    })
                })
        } else {
            // Profile exists - just check if org context needs updating
            const routeOrgId = to.params.orgId
            const currentActiveOrgId = store.getters.activeOrganization?.organization?.id

            if (routeOrgId && routeOrgId !== currentActiveOrgId) {
                // Use the same clearing logic as useSwitchWorkspace
                const { useComputeResourcesStore } = await import('@/stores/computeResourcesStore')
                useComputeResourcesStore().clearCache()
                await Promise.all([
                    store.dispatch('clearState'),
                    store.dispatch('clearDatasetFilters'),
                    store.dispatch('datasetModule/clearSearchState'),
                    store.dispatch('updateFilesProxyId', null)
                ])

                // Switch the backend session to match the URL FIRST
                let sessionSwitched = false
                try {
                    const token = await useGetToken()
                    const switchOrgUrl = `${siteConfig.apiUrl}/session/switch-organization?organization_id=${routeOrgId}&api_key=${token}`
                    await useSendXhr(switchOrgUrl, {method: 'PUT'})
                    sessionSwitched = true
                    console.log(`Successfully switched session to organization: ${routeOrgId}`)
                } catch (err) {
                    console.warn('Failed to switch organization session:', err)
                    EventBus.$emit('toast', {
                        detail: {
                            type: 'warning',
                            msg: 'Unable to switch workspace session. Some features may be unavailable.'
                        }
                    })
                }

                // Only proceed with data loading if session switch succeeded
                await checkActiveOrg(to)
                if (sessionSwitched) {
                    await useGetPrimaryData().catch(err => {
                        console.error('Error loading workspace data:', err)
                        EventBus.$emit('toast', {
                            detail: {
                                type: 'warning',
                                msg: 'Workspace switched but some data may still be loading.'
                            }
                        })
                    })
                }
            }
        }

        if (needsFederatedSetupRedirect(to)) {
            return next({ name: 'federated-sign-up' })
        }
        next()
    }
})

router.afterEach((to) => {

    // A top-level page: the primary nav shown, collapsed or not as the user
    // last chose with its handle (not always expanded)
    if (topLevelRoutes.indexOf(to.name) >= 0) {
        store.dispatch('togglePrimaryNav', true)
        store.dispatch('condensePrimaryNav', store.state.primaryNavPreferCondensed)
        store.dispatch('condenseSecondaryNav', false)
    }
})

//  ------ HELPER FUNCTIONS -------

/**
 * A new ORCID sign-up keeps a placeholder name and email until it finishes
 * SetupFederatedLogin, so it is sent there before going anywhere else.
 */
function needsFederatedSetupRedirect(to) {
    return to.name !== 'federated-sign-up' && needsFederatedSetup(store.getters.profile)
}

async function checkActiveOrg(to) {
    const preferredOrgId = store.getters.profile.preferredOrganization
    const orgs = store.getters.organizations
    const routeOrgId = to.params.orgId
    const currentActiveOrgId = store.getters.activeOrganization?.organization?.id
    
    // Determine which org ID to use
    const targetOrgId = routeOrgId || preferredOrgId || path(['organizations', 0, 'organization', 'id'], orgs)
    
    // Check if target org is already active - no need to do anything
    if (targetOrgId === currentActiveOrgId) {
        return Promise.resolve()
    }
    
    // Find the organization in the user's list
    const activeOrgIndex = orgs.findIndex(org => org.organization.id === targetOrgId)
    const activeOrg = orgs[activeOrgIndex]
    
    // Check if this is a shared dataset (org not in user's list)
    if (routeOrgId && activeOrgIndex === -1) {
        // User is navigating to a shared dataset in an org they're not a member of
        // Create a minimal org object for navigation context
        const guestOrg = {
            organization: {
                id: routeOrgId,
                name: 'External Workspace',
                isGuest: true
            },
            isGuest: true
        }
        return store.dispatch('updateActiveOrganization', guestOrg)
    } else if (activeOrg) {
        // User is a member of this org
        // For route-based navigation, just update the active org without using useSwitchWorkspace
        // which is designed for user-initiated switches and includes router.replace calls
        return store.dispatch('updateActiveOrganization', activeOrg)
    }
    
    // Fallback - shouldn't normally reach here
    return Promise.resolve()
}


