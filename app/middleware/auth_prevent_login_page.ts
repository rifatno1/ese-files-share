export default defineNuxtRouteMiddleware(async to => {
	if (to.meta.auth?.type === 'admin') {
		return navigateTo('/admin', { redirectCode: 302 })
	}
	if (to.meta.auth?.type === 'batch') {
		return navigateTo('/', { redirectCode: 302 })
	}
})
