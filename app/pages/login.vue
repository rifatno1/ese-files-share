<template>
	<div
		class="max-w-300 relative left-1/2 -translate-x-1/2 grid items-center justify-items-center">
		<form
			@submit.prevent="submit"
			class="m-4 w-[calc(100%-2rem)] max-w-180 grid grid-cols-[40%_1fr] gap-4 border-2 border-cyan-600 rounded-2xl overflow-hidden max-[650px]:grid-cols-1 max-[650px]:max-w-120">
			<div
				class="m-2 overflow-hidden rounded-xl self-center max-[650px]:hidden">
				<img src="/logo/logo-512.png" alt="Website Logo" draggable="false" />
			</div>
			<div class="bg-cyan-300 grid items-center">
				<div class="grid gap-4 p-4">
					<h3
						class="text-2xl border-b-2 px-2 font-semibold justify-self-center">
						Login
					</h3>
					<div
						class="grid grid-cols-[auto_1fr] gap-2 items-center max-[400px]:grid-cols-none">
						<label for="batch">{{ isAdmin ? 'Username:' : 'Batch:' }}</label>
						<input
							required
							:min="isAdmin ? 8 : 4"
							:max="isAdmin ? 16 : 6"
							:disabled="busy"
							v-model="batch_username"
							type="text"
							id="batch"
							class="bg-white py-0.5 px-1 rounded-md outline-cyan-600"
							placeholder="Enter Batch (All Capital Letters)" />
						<label for="password">Password:</label>
						<input
							required
							min="8"
							:max="isAdmin ? 32 : 16"
							:disabled="busy"
							v-model="password"
							type="password"
							id="password"
							class="bg-white py-0.5 px-1 rounded-md outline-cyan-600"
							placeholder="Enter Password" />
						<div class="col-span-full flex gap-2 items-center">
							<input
								type="checkbox"
								class="accent-cyan-600 cursor-pointer"
								v-model="stay"
								id="stay" />
							<label for="stay" class="select-none cursor-pointer">
								Stay Logged In
							</label>
						</div>
					</div>
					<button
						:disabled="busy"
						type="submit"
						class="bg-white justify-self-center px-4 py-1 rounded-lg border-2 border-cyan-600">
						Login
					</button>
				</div>
			</div>
		</form>
	</div>
</template>

<script setup lang="ts">
	useHead({ title: 'Login - ESE Files' })
	definePageMeta({ middleware: ['auth-prevent-login-page'] })

	const batch_username = ref('')
	const password = ref('')
	const stay = ref(false)
	const busy = ref(false)
	const isAdmin = computed(() => batch_username.value.startsWith('Admin_'))

	async function submit() {
		try {
			if (busy.value) return
			busy.value = true

			const key = isAdmin.value ? 'username' : 'batch'
			const response:
				| { status: 'success'; type: 'admin' | 'batch' }
				| { status: 'invalid_credentials' } = await $fetch('/api/login', {
				method: 'POST',
				body: {
					[key]: batch_username.value,
					password: password.value,
					stay: stay.value
				}
			})
			if (response.status === 'success') {
				setNotification('Logged in successfully.')
				await navigateTo(response.type === 'admin' ? '/admin' : '/upload')
			} else if (response.status === 'invalid_credentials') {
				setNotification(`Invalid ${key} or password.`, true)
			}
		} catch (e) {
			setNotification('Some errors occured. Please try again.', true)
		} finally {
			busy.value = false
		}
	}
</script>
