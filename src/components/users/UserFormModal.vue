<script setup lang="ts">
import { onMounted, onUnmounted, reactive, watch } from 'vue'
import type { User, UserPayload } from '@/services/usersService'

const props = defineProps<{
  open: boolean
  user: User | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  close: []
  submit: [payload: UserPayload]
}>()

const form = reactive({
  name: '',
  username: '',
  email: '',
  phone: '',
  website: '',
  street: '',
  suite: '',
  city: '',
  zipcode: '',
  lat: '',
  lng: '',
  companyName: '',
  catchPhrase: '',
  bs: '',
})

const formErrors = reactive({
  name: '',
  username: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  companyName: '',
})

function resetErrors() {
  formErrors.name = ''
  formErrors.username = ''
  formErrors.email = ''
  formErrors.phone = ''
  formErrors.street = ''
  formErrors.city = ''
  formErrors.companyName = ''
}

watch(
  () => [props.open, props.user] as const,
  ([isOpen, user]) => {
    if (!isOpen) return
    form.name = user?.name ?? ''
    form.username = user?.username ?? ''
    form.email = user?.email ?? ''
    form.phone = user?.phone ?? ''
    form.website = user?.website ?? ''
    form.street = user?.address.street ?? ''
    form.suite = user?.address.suite ?? ''
    form.city = user?.address.city ?? ''
    form.zipcode = user?.address.zipcode ?? ''
    form.lat = user?.address.geo.lat ?? ''
    form.lng = user?.address.geo.lng ?? ''
    form.companyName = user?.company.name ?? ''
    form.catchPhrase = user?.company.catchPhrase ?? ''
    form.bs = user?.company.bs ?? ''
    resetErrors()
  },
  { immediate: true },
)

function validate(): boolean {
  resetErrors()
  let valid = true

  if (form.name.trim().length < 2) {
    formErrors.name = 'El nombre es obligatorio y debe tener al menos 2 caracteres.'
    valid = false
  }

  if (form.username.trim().length < 2) {
    formErrors.username = 'El nombre de usuario debe tener al menos 2 caracteres.'
    valid = false
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailPattern.test(form.email.trim())) {
    formErrors.email = 'Ingresa un correo electrónico válido.'
    valid = false
  }

  if (form.phone.trim().length < 5) {
    formErrors.phone = 'El teléfono es obligatorio y debe tener al menos 5 caracteres.'
    valid = false
  }

  if (form.street.trim().length < 2) {
    formErrors.street = 'La calle es obligatoria.'
    valid = false
  }

  if (form.city.trim().length < 2) {
    formErrors.city = 'La ciudad es obligatoria.'
    valid = false
  }

  if (form.companyName.trim().length < 2) {
    formErrors.companyName = 'El nombre de la empresa es obligatorio.'
    valid = false
  }

  return valid
}

function handleSubmit() {
  if (!validate()) return
  emit('submit', {
    name: form.name.trim(),
    username: form.username.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    website: form.website.trim(),
    address: {
      street: form.street.trim(),
      suite: form.suite.trim(),
      city: form.city.trim(),
      zipcode: form.zipcode.trim(),
      geo: {
        lat: form.lat.trim(),
        lng: form.lng.trim(),
      },
    },
    company: {
      name: form.companyName.trim(),
      catchPhrase: form.catchPhrase.trim(),
      bs: form.bs.trim(),
    },
  })
}

function handleClose() {
  if (props.submitting) return
  emit('close')
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    handleClose()
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="user-form-modal-title"
    @click.self="handleClose"
  >
    <div
      class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
    >
      <div class="mb-5 flex items-center justify-between gap-3">
        <h2 id="user-form-modal-title" class="text-lg font-semibold text-slate-900">
          {{ user ? `Editar usuario #${user.id}` : 'Crear nuevo usuario' }}
        </h2>
        <button
          type="button"
          class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Cerrar modal"
          :disabled="submitting"
          @click="handleClose"
        >
          ✕
        </button>
      </div>

      <form class="space-y-5" novalidate @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="user-name" class="block text-sm font-medium text-slate-700">Nombre</label>
            <input
              id="user-name"
              v-model="form.name"
              type="text"
              class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
              :class="
                formErrors.name
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              "
              placeholder="Ej. Leanne Graham"
              required
            />
            <p v-if="formErrors.name" class="text-xs font-medium text-rose-600">
              {{ formErrors.name }}
            </p>
          </div>

          <div class="space-y-1.5">
            <label for="user-username" class="block text-sm font-medium text-slate-700">
              Nombre de usuario
            </label>
            <input
              id="user-username"
              v-model="form.username"
              type="text"
              class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
              :class="
                formErrors.username
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              "
              placeholder="Ej. Bret"
              required
            />
            <p v-if="formErrors.username" class="text-xs font-medium text-rose-600">
              {{ formErrors.username }}
            </p>
          </div>

          <div class="space-y-1.5">
            <label for="user-email" class="block text-sm font-medium text-slate-700">
              Correo electrónico
            </label>
            <input
              id="user-email"
              v-model="form.email"
              type="email"
              class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
              :class="
                formErrors.email
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              "
              placeholder="correo@ejemplo.com"
              required
            />
            <p v-if="formErrors.email" class="text-xs font-medium text-rose-600">
              {{ formErrors.email }}
            </p>
          </div>

          <div class="space-y-1.5">
            <label for="user-phone" class="block text-sm font-medium text-slate-700"
              >Teléfono</label
            >
            <input
              id="user-phone"
              v-model="form.phone"
              type="text"
              class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
              :class="
                formErrors.phone
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              "
              placeholder="Ej. 1-770-736-8031"
              required
            />
            <p v-if="formErrors.phone" class="text-xs font-medium text-rose-600">
              {{ formErrors.phone }}
            </p>
          </div>

          <div class="space-y-1.5 sm:col-span-2">
            <label for="user-website" class="block text-sm font-medium text-slate-700">
              Sitio web
            </label>
            <input
              id="user-website"
              v-model="form.website"
              type="text"
              class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              placeholder="Ej. hildegard.org"
            />
          </div>
        </div>

        <fieldset class="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <legend class="px-1 text-xs font-semibold tracking-wider text-slate-600 uppercase">
            Dirección
          </legend>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label for="user-street" class="block text-sm font-medium text-slate-700">
                Calle
              </label>
              <input
                id="user-street"
                v-model="form.street"
                type="text"
                class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
                :class="
                  formErrors.street
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                "
                placeholder="Ej. Kulas Light"
                required
              />
              <p v-if="formErrors.street" class="text-xs font-medium text-rose-600">
                {{ formErrors.street }}
              </p>
            </div>

            <div class="space-y-1.5">
              <label for="user-suite" class="block text-sm font-medium text-slate-700">
                Suite / Depto
              </label>
              <input
                id="user-suite"
                v-model="form.suite"
                type="text"
                class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                placeholder="Ej. Apt. 556"
              />
            </div>

            <div class="space-y-1.5">
              <label for="user-city" class="block text-sm font-medium text-slate-700">Ciudad</label>
              <input
                id="user-city"
                v-model="form.city"
                type="text"
                class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
                :class="
                  formErrors.city
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                "
                placeholder="Ej. Gwenborough"
                required
              />
              <p v-if="formErrors.city" class="text-xs font-medium text-rose-600">
                {{ formErrors.city }}
              </p>
            </div>

            <div class="space-y-1.5">
              <label for="user-zipcode" class="block text-sm font-medium text-slate-700">
                Código postal
              </label>
              <input
                id="user-zipcode"
                v-model="form.zipcode"
                type="text"
                class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                placeholder="Ej. 92998-3874"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <legend class="px-1 text-xs font-semibold tracking-wider text-slate-600 uppercase">
            Empresa
          </legend>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div class="space-y-1.5 sm:col-span-2">
              <label for="user-company-name" class="block text-sm font-medium text-slate-700">
                Nombre de la empresa
              </label>
              <input
                id="user-company-name"
                v-model="form.companyName"
                type="text"
                class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
                :class="
                  formErrors.companyName
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                "
                placeholder="Ej. Romaguera-Crona"
                required
              />
              <p v-if="formErrors.companyName" class="text-xs font-medium text-rose-600">
                {{ formErrors.companyName }}
              </p>
            </div>

            <div class="space-y-1.5">
              <label for="user-company-phrase" class="block text-sm font-medium text-slate-700">
                Eslogan
              </label>
              <input
                id="user-company-phrase"
                v-model="form.catchPhrase"
                type="text"
                class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                placeholder="Ej. Multi-layered neural-net"
              />
            </div>

            <div class="space-y-1.5">
              <label for="user-company-bs" class="block text-sm font-medium text-slate-700">
                Giro / BS
              </label>
              <input
                id="user-company-bs"
                v-model="form.bs"
                type="text"
                class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                placeholder="Ej. harness real-time e-markets"
              />
            </div>
          </div>
        </fieldset>

        <div class="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="submitting"
            @click="handleClose"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="submitting"
          >
            {{ submitting ? 'Guardando...' : user ? 'Guardar cambios' : 'Crear usuario' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
