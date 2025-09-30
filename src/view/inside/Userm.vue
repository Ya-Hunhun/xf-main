<template>
  <div>
    <div class="user-management-page bg-gray-50 min-h-screen" :class="containerClass">
      <!-- 页面标题 -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 class="text-[clamp(1.5rem,3vw,2rem)] font-bold text-gray-900">用户管理</h2>
          <p class="text-gray-500 mt-1">管理系统用户账户和权限</p>
        </div>
        <div class="mt-4 md:mt-0 flex items-center space-x-3">
          <div class="bg-white border border-gray-200 rounded-lg shadow-sm flex items-center px-4 py-2">
            <i class="fa fa-calendar text-gray-500 mr-2"></i>
            <span class="text-sm font-medium">{{ currentDate }}</span>
          </div>
          <div class="bg-white border border-gray-200 rounded-lg shadow-sm flex items-center px-4 py-2">
            <i class="fa fa-clock text-gray-500 mr-2"></i>
            <span class="text-sm font-medium">{{ currentTime }}</span>
          </div>
        </div>
      </div>

      <!-- 搜索和筛选 -->
      <div
        class="bg-white border border-gray-200 rounded-xl p-5 mb-6 transition-all transform hover:-translate-y-1 hover:shadow-lg">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div class="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-3">
            <div class="relative w-full md:w-64">
              <input type="text" v-model="searchTerm" placeholder="搜索用户..."
                class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 pl-10 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30">
              <i class="fa fa-search absolute left-3 top-3 text-gray-500"></i>
            </div>

            <div class="w-full md:w-48">
              <select v-model="selectedRole"
                class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="">所有角色</option>
                <option value="superadmin">超级管理员</option>
                <option value="admin">管理员</option>
              </select>
            </div>

            <div class="w-full md:w-48">
              <select v-model="selectedStatus"
                class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="">所有状态</option>
                <option value="active">活跃</option>
                <option value="locked">锁定</option>
                <option value="pending">待审核</option>
              </select>
            </div>
          </div>

          <div class="mt-3 md:mt-0">
            <button @click="showAddUserModal = true"
              class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center">
              <i class="fa fa-plus mr-2"></i>
              <span>添加用户</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 用户列表 -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-gray-50 text-left">
                <th class="px-6 py-4 text-sm font-medium text-gray-500">用户信息</th>
                <th class="px-6 py-4 text-sm font-medium text-gray-500">角色</th>
                <th class="px-6 py-4 text-sm font-medium text-gray-500">手机号码</th>
                <th class="px-6 py-4 text-sm font-medium text-gray-500">电子邮箱</th>
                <th class="px-6 py-4 text-sm font-medium text-gray-500">所属组织</th>
                <th class="px-6 py-4 text-sm font-medium text-gray-500">上次登录</th>
                <th class="px-6 py-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(user, _index) in filteredUsers" :key="user.id" class="border-b border-gray-200 table-row">
                <td class="px-6 py-4">
                  <div class="flex items-center">
                    <img :src="user.url" :alt="user.username" class="w-10 h-10 rounded-full object-cover user-avatar">
                    <div class="ml-3">
                      <p class="text-sm font-medium text-gray-900">{{ user.username }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span :class="getRoleBadgeClass(user.role)"
                    class="px-2 py-1 text-xs font-medium rounded-full role-badge">
                    {{ getRoleText(user.role) }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="flex items-center text-xs font-medium">
                    <span :class="getStatusDotClass(user.status)" class="w-2 h-2 rounded-full mr-1"></span>
                    <span :class="getStatusTextClass(user.status)">
                      {{ user.phone }}
                    </span>
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="flex items-center text-xs font-medium">
                    <span :class="getStatusDotClass(user.status)" class="w-2 h-2 rounded-full mr-1"></span>
                    <span :class="getStatusTextClass(user.status)">
                      {{ user.email }}
                    </span>
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="flex items-center text-xs font-medium">
                    <span :class="getStatusDotClass(user.status)" class="w-2 h-2 rounded-full mr-1"></span>
                    <span :class="getStatusTextClass(user.status)">
                      {{ user.groupId }}
                    </span>
                  </span>
                </td>
                <td class="px-6 py-4">
                  <p class="text-sm text-gray-500">{{ formatLastLogin(user.updateTime) }}</p>
                </td>
                <td class="px-6 py-4">
                  <div class="flex space-x-2">
                    <button @click="editUser(user)" class="p-1 text-gray-500 hover:text-primary" title="编辑">
                      <i class="fa fa-edit"></i>
                    </button>
                    <button v-if="user.status === 'pending'" @click="approveUser(user.id)"
                      class="p-1 text-gray-500 hover:text-success" title="审核通过">
                      <i class="fa fa-check"></i>
                    </button>
                    <button v-if="user.status === 'locked'" @click="unlockUser(user.id)"
                      class="p-1 text-gray-500 hover:text-success" title="解锁">
                      <i class="fa fa-unlock"></i>
                    </button>
                    <button v-if="user.role !== 'superadmin'" @click="deleteUser(user.id)"
                      class="p-1 text-gray-500 hover:text-danger" title="删除">
                      <i class="fa fa-trash"></i>
                    </button>
                    <button v-if="user.role === 'superadmin'" class="p-1 text-gray-300 cursor-not-allowed"
                      title="超级管理员无法删除" disabled>
                      <i class="fa fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 分页 -->
        <div class="px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <div class="text-sm text-gray-500">
            显示 <span class="text-gray-900">{{ startIndex }}</span> 到 <span class="text-gray-900">{{ endIndex }}</span>
            条，共
            <span class="text-gray-900">{{ totalUsers }}</span> 条记录
          </div>
          <div class="flex space-x-1">
            <button @click="prevPage" :disabled="currentPage === 1"
              class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed">
              <i class="fa fa-angle-left"></i>
            </button>
            <button v-for="page in visiblePages" :key="page" @click="goToPage(page)"
              :class="page === currentPage ? 'bg-primary text-white' : 'border border-gray-200 text-gray-500 hover:border-primary hover:text-primary'"
              class="w-8 h-8 flex items-center justify-center rounded-lg">
              {{ page }}
            </button>
            <button @click="nextPage" :disabled="currentPage === totalPages"
              class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed">
              <i class="fa fa-angle-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加用户模态框 -->
    <div v-if="showAddUserModal"
      class="fixed inset-0 bg-black/10 flex items-center justify-center z-50 transition-all duration-300"
      @click="closeModal">
      <div class="bg-white border border-gray-200 rounded-xl w-full max-w-md mx-4" @click.stop>
        <div class="p-5 border-b border-gray-200 flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">{{ editingUser ? '编辑用户' : '添加新用户' }}</h3>
          <button @click="closeModal" class="text-gray-500 hover:text-gray-900 transition-colors">
            <i class="fa fa-times"></i>
          </button>
        </div>

        <div class="p-5">
          <form @submit.prevent="submitUser">
            <div class="space-y-4">
              <div>
                <label class="block text-sm text-gray-500 mb-1">用户名</label>
                <input type="text" v-model="userForm.name"
                  class="form-input w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900"
                  placeholder="请输入用户名" required>
              </div>

              <div>
                <label class="block text-sm text-gray-500 mb-1">邮箱</label>
                <input type="email" v-model="userForm.email"
                  class="form-input w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900"
                  placeholder="请输入邮箱" required>
              </div>

              <div>
                <label class="block text-sm text-gray-500 mb-1">手机号</label>
                <input type="email" v-model="userForm.phone"
                  class="form-input w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900"
                  placeholder="请输入手机号" required>
              </div>


              <div v-if="!editingUser">
                <label class="block text-sm text-gray-500 mb-1">密码</label>
                <input type="password" v-model="userForm.password"
                  class="form-input w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900"
                  placeholder="请输入密码" required>
              </div>

              <div v-if="!editingUser">
                <label class="block text-sm text-gray-500 mb-1">确认密码</label>
                <input type="password" v-model="userForm.confirmPassword"
                  class="form-input w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900"
                  placeholder="请再次输入密码" required>
              </div>

              <div>
                <label class="block text-sm text-gray-500 mb-1">用户角色</label>
                <select v-model="userForm.role" :disabled="!!(editingUser && editingUser.role === 'superadmin')"
                  class="form-select w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900"
                  :class="{ 'opacity-50 cursor-not-allowed': editingUser && editingUser.role === 'superadmin' }"
                  required>
                  <option value="admin">管理员</option>
                  <option value="superadmin">超级管理员</option>
                </select>
                <p v-if="editingUser && editingUser.role === 'superadmin'" class="text-xs text-gray-500 mt-1">
                  超级管理员角色无法修改
                </p>
              </div>

              <!-- <div>
                <label class="flex items-center">
                  <input type="checkbox" v-model="userForm.enabled"
                    class="form-checkbox h-4 w-4 text-primary border-gray-300 rounded">
                  <span class="ml-2 text-sm text-gray-600">启用账户</span>
                </label>
              </div> -->
            </div>
          </form>
        </div>

        <div class="p-5 border-t border-gray-200 flex justify-end space-x-3">
          <button @click="closeModal"
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            取消
          </button>
          <button @click="submitUser"
            class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            {{ editingUser ? '保存修改' : '添加用户' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import {
  getUserList,
  createUser,
  updateUser,
  deleteUser as deleteUserApi,
  approveUser as approveUserApi,
  unlockUser as unlockUserApi,
  getUserChange
} from '../../api/user/user'
import type {
  UserListItem,
  UserChange
} from '../../api/user/type'
import { useUserStore } from '@/store/user'

// 响应式数据
const currentTime = ref('')
const currentDate = ref('')
const searchTerm = ref('')
const selectedRole = ref('')
const selectedStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(5)
const showAddUserModal = ref(false)
const editingUser = ref<UserListItem | null>(null)
const loading = ref(false)

// 侧边栏状态
const isSidebarCollapsed = ref<boolean>(
  typeof window !== 'undefined'
    ? localStorage.getItem('isSidebarCollapsed') === 'true' || window.innerWidth < 768
    : false
)

// 用户表单
const userForm = ref({
  name: '',
  email: '',
  phone:'',
  password: '',
  confirmPassword: '',
  role: 'admin',
  enabled: true
})
// 用户列表
const users = ref<UserListItem[]>([])

//
const userStore = useUserStore()

// 计算属性
const filteredUsers = computed(() => {
  return users.value // API已经处理了筛选逻辑
})

const userChange = ref<UserChange>({
  total: 0,
  active: 0,
  online: 0,
  pending: 0
})

const totalUsers = computed(() => users.value.length)
const totalPages = computed(() => Math.ceil(totalUsers.value / pageSize.value))
const startIndex = computed(() => (currentPage.value - 1) * pageSize.value + 1)
const endIndex = computed(() => Math.min(currentPage.value * pageSize.value, totalUsers.value))

const containerClass = computed(() => {
  return isSidebarCollapsed.value
    ? 'w-full p-4 transition-all duration-300'
    : 'w-full p-6 transition-all duration-300'
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

// 方法
const updateDateTime = () => {
  const now = new Date()

  const dateOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }
  currentDate.value = now.toLocaleDateString('zh-CN', dateOptions)

  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }
  currentTime.value = now.toLocaleTimeString('zh-CN', timeOptions)
}

// 获取用户列表数据
const fetchUserList = async () => {
  try {
    loading.value = true
    const response = await getUserList()
    users.value = response
  } catch (error) {
    console.error('Error fetching user list:', error)
  } finally {
    loading.value = false
  }
}

const getRoleBadgeClass = (role: string) => {
  const classes = {
    superadmin: 'bg-primary/10 text-primary',
    admin: 'bg-secondary/10 text-secondary'
  }
  return classes[role as keyof typeof classes] || 'bg-gray-100 text-gray-600'
}

const getRoleText = (role: string) => {
  const texts = {
    superadmin: '超级管理员',
    admin: '管理员'
  }
  return texts[role as keyof typeof texts] || '未知'
}

const getStatusDotClass = (status: string) => {
  const classes = {
    active: 'bg-success',
    locked: 'bg-danger',
    pending: 'bg-warning'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-400'
}

const getStatusTextClass = (status: string) => {
  const classes = {
    active: 'text-success',
    locked: 'text-danger',
    pending: 'text-warning'
  }
  return classes[status as keyof typeof classes] || 'text-gray-400'
}

// const getStatusText = (status: string) => {
//   const texts = {
//     active: '活跃',
//     locked: '锁定',
//     pending: '待审核'
//   }
//   return texts[status as keyof typeof texts] || '未知'
// }

const formatLastLogin = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString('zh-CN')
}

// // 根据数值变化获取文字样式类
// const getChangeTextClass = (value: number) => {
//   if (value > 0) return 'text-success'
//   if (value < 0) return 'text-danger'
//   return 'text-warning'
// }

// // 根据数值变化获取图标
// const getChangeIcon = (value: number) => {
//   if (value > 0) return 'fa fa-arrow-up'
//   if (value < 0) return 'fa fa-arrow-down'
//   return 'fa fa-minus'
// }

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

const goToPage = (page: number) => {
  currentPage.value = page
}

const closeModal = () => {
  showAddUserModal.value = false
  editingUser.value = null
  userForm.value = {
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'admin',
    enabled: true
  }
}

const editUser = (user: UserListItem) => {
  editingUser.value = user
  userForm.value = {
    name: user.username,
    email: user.email,
    phone: user.phone,
    password: '',
    confirmPassword: '',
    role: user.role,
    enabled: user.status === 'active'
  }
  showAddUserModal.value = true
}

const submitUser = () => {
  // 验证表单
  if (!userForm.value.name || !userForm.value.email) {
    alert('请填写必填字段')
    return
  }

  if (!editingUser.value && userForm.value.password !== userForm.value.confirmPassword) {
    alert('密码确认不匹配')
    return
  }

  if (editingUser.value) {
    // 编辑用户
    updateUser({
      id: editingUser.value.id,
      name: userForm.value.name,
      email: userForm.value.email,
      role: userForm.value.role,
      enabled: userForm.value.enabled
    }).then(() => {
      alert('用户更新成功！')
      // 刷新列表
      fetchUserList()
      closeModal()
    }).catch(error => {
      console.error('Error updating user:', error)
      alert('用户更新失败！')
    })
  } else {
    // 添加新用户
    createUser({
      name: userForm.value.name,
      email: userForm.value.email,
      password: userForm.value.password,
      role: userForm.value.role,
      enabled: userForm.value.enabled
    }).then(() => {
      alert('用户添加成功！')
      // 刷新列表
      fetchUserList()
      closeModal()
    }).catch(error => {
      console.error('Error adding user:', error)
      alert('用户添加失败！')
    })
  }
}

const approveUser = (userId: number) => {
  approveUserApi(userId).then(() => {
    alert('用户审核通过！')
    // 刷新列表
    fetchUserList()
  }).catch(error => {
    console.error('Error approving user:', error)
    alert('用户审核失败！')
  })
}

const unlockUser = (userId: number) => {
  unlockUserApi(userId).then(() => {
    alert('用户解锁成功！')
    // 刷新列表
    fetchUserList()
  }).catch(error => {
    console.error('Error unlocking user:', error)
    alert('用户解锁失败！')
  })
}

const deleteUser = (userId: number) => {
  if (confirm('确定要删除这个用户吗？')) {
    deleteUserApi(userId).then(() => {
      alert('用户删除成功！')
      // 刷新列表
      fetchUserList()
    }).catch(error => {
      console.error('Error deleting user:', error)
      alert('用户删除失败！')
    })
  }
}

// 生命周期
let timeInterval: NodeJS.Timeout | null = null

// 监听localStorage变化
const handleStorageChange = (e: StorageEvent) => {
  if (e.key === 'isSidebarCollapsed' && e.newValue !== null) {
    isSidebarCollapsed.value = e.newValue === 'true'
  }
}

// 监听自定义侧边栏切换事件
const handleSidebarToggle = (e: CustomEvent) => {
  isSidebarCollapsed.value = e.detail.collapsed
}

// 监听窗口大小变化
const handleResize = () => {
  if (window.innerWidth < 768) {
    isSidebarCollapsed.value = true
  }
}

const fetchUserChange = async () => {
  try {
    const response = await getUserChange()
    userChange.value = response as UserChange
  } catch (error) {
    console.error('Error fetching user change:', error)
  }
}

// 监听搜索条件变化，自动刷新用户列表
watch([searchTerm, selectedRole, selectedStatus], () => {
  currentPage.value = 1 // 重置到第一页
  fetchUserList()
}, { immediate: true }) // immediate: true 确保在组件挂载时也触发一次

// 监听页码变化，刷新用户列表
watch(currentPage, () => {
  fetchUserList()
})

onMounted(async() => {
  
  await fetchUserList()
  
  const exits = users.value.find(u =>{u.userId === userStore.userInfo?.id})

  if(!exits){
    
  }

  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
  fetchUserChange()
  // 添加事件监听器
  window.addEventListener('storage', handleStorageChange)
  window.addEventListener('resize', handleResize)
  window.addEventListener('sidebar-toggle', handleSidebarToggle as EventListener)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
    timeInterval = null
  }

  // 清理事件监听器
  window.removeEventListener('storage', handleStorageChange)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('sidebar-toggle', handleSidebarToggle as EventListener)
})
</script>

<style scoped>
.table-row:hover {
  background-color: rgba(22, 93, 255, 0.05);
}

.form-input:focus,
.form-select:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.2);
  border-color: #165DFF;
}
</style>