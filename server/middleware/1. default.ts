export default defineEventHandler(async ev => {
	if (ev.method === 'GET' && ev.path !== '/' && ev.path.endsWith('/')) {
		return sendRedirect(ev, ev.path.slice(0, -1), 308)
	}

	const url = getRequestURL(ev)

	// client side rendering, mainly for PWA
	if (
		ev.method === 'GET' &&
		url.pathname === '/' &&
		url.searchParams.get('csr') === '1'
	) {
		if (ev.context.nuxt?.constructor === Object) ev.context.nuxt.noSSR = true
		else ev.context.nuxt = { noSSR: true }
	}

	/**
	 * try to connect to server on any request to /api or /download and run tasks
	 * if fails send 500 error
	 */
	if (
		url.pathname === '/api' ||
		url.pathname.startsWith('/api/') ||
		url.pathname === '/download'
	) {
		// check if connected to mongo
		if (mongo.client) {
			await mongoAutoTasks()
			return
		}

		// not connected to mongo, try to connect
		await mongo.init()

		// rechek if connected to mongo
		if (mongo.client) {
			await mongoAutoTasks()
			return
		}

		// still not connected to mongo, send 500 error
		setResponseStatus(ev, 500)
		return send(ev)
	}
})
