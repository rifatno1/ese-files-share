export default defineNuxtRouteMiddleware(async to => {
	if (!to.meta.auth) return navigateTo('/login', { redirectCode: 302 })
	if (to.meta.auth.type === 'admin') return
	return showError({ statusCode: 403 })
})
