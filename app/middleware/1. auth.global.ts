declare module 'vue-router' {
	interface RouteMeta {
		auth?: AuthDataType
	}
}

type AuthDataType =
	| null
	| {
			type: 'admin'
			access: 'admin'
			username: string
	  }
	| {
			type: 'batch'
			access: 'user' | 'admin'
			batch: string
	  }

function getAuthData(): AuthDataType {
	const TokenS = useCookie('TokenS').value?.split('.')[0]
	const TokenP = useCookie('TokenP').value?.split('.')[0]
	const Stay = useCookie('Stay').value?.split('.')[0]

	if (!TokenS || !TokenP || !Stay) {
		deleteAuthCookies()
		return null
	}

	try {
		const [type, access, username_batch] = atob(TokenP).split('||')

		if (!type || !access || !username_batch) {
			deleteAuthCookies()
			return null
		}

		if (type === 'admin' && access === 'admin') {
			return { type, access, username: username_batch }
		}

		if (type === 'batch' && (access === 'user' || access === 'admin')) {
			return { type: type, access: access, batch: username_batch }
		}

		deleteAuthCookies()
		return null
	} catch {
		deleteAuthCookies()
		return null
	}
}

export default defineNuxtRouteMiddleware(to => {
	const authData = getAuthData()
	to.meta.auth = authData
})
