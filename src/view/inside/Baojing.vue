<template>
  <div class="bg-white rounded-xl shadow-card p-6 m-4 mb-8">
    <!-- 页面标题和操作区 -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
      <div>
        <h3 class="text-lg font-semibold text-gray-800">报警管理</h3>
        <p class="text-gray-500 mt-1">查看和处理系统中的所有报警信息</p>
      </div>
      <div class="mt-4 md:mt-0 flex flex-wrap items-center gap-3">
        <div class="relative flex-1 max-w-xs">
          <input v-model="searchText" type="text" placeholder="搜索报警信息..."
            class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
            >
          <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>

        <div class="flex items-center space-x-2">
          <div class="relative">
            <select v-model="statusFilter"
              class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm">
              <option value="">全部状态</option>
              <option value="0">未处理</option>
              <option value="1">已处理</option>
              <option value="2">处理中</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <i class="fa-solid fa-chevron-down text-xs"></i>
            </div>
          </div>

          <div class="relative">
            <select v-model="alarmDevice"
              class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm">
              <option value="camera">视频报警</option>
              <option value="device">设备报警</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <i class="fa-solid fa-chevron-down text-xs"></i>
            </div>
          </div>

          <div class="relative">
            <select v-model="typeFilter"
              class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm">
              <option value="">全部类型</option>
              <option v-for="(type,index) in alarmTypes" :value="index + 1">{{type}}</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <i class="fa-solid fa-chevron-down text-xs"></i>
            </div>
          </div>
        </div>

      </div>
    </div>
    <!-- 数据统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm">报警总数</p>
            <h3 class="text-2xl font-bold mt-1 text-gray-800">{{ alarmCount?.totalAlarm }}</h3>
          </div>
          <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
            <i class="fa-solid fa-bell text-gray-600"></i>
          </div>
        </div>
      </div>

      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm">未处理报警</p>
            <h3 class="text-2xl font-bold mt-1 text-gray-800">{{ alarmCount?.totalUnprocessed }}</h3>
          </div>
          <div class="w-10 h-10 rounded-full bg-red-600/10 flex items-center justify-center">
            <i class="fa-solid fa-triangle-exclamation text-red-600"></i>
          </div>
        </div>
      </div>

      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm">处理中报警</p>
            <h3 class="text-2xl font-bold mt-1 text-gray-800">{{ alarmCount?.totalProcessing }}</h3>
          </div>
          <div class="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
            <i class="fa-solid fa-gear text-yellow-500"></i>
          </div>
        </div>
      </div>

      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm">已处理报警</p>
            <h3 class="text-2xl font-bold mt-1 text-gray-800">{{ alarmCount?.totalProcessed }}</h3>
          </div>
          <div class="w-10 h-10 rounded-full bg-green-600/10 flex items-center justify-center">
            <i class="fa-solid fa-circle-check text-green-600"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- 报警类型分布图表 -->
    <div v-if="alarmDevice === 'device'" class="bg-gray-50 rounded-lg p-4 mb-6">
      <h4 class="text-sm font-medium text-gray-600 mb-4">报警类型分布</h4>
      <div class="h-48">
        <canvas ref="alarmTypeChartRef"></canvas>
      </div>
    </div>

    <!-- 报警列表 -->
    <div class="overflow-x-auto">
      <!-- 设备 -->
      <table v-if="alarmDevice === 'device'" class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th scope="col" class="pl-8 pr-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>报警ID</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>报警类型/报警设备</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>位置</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>时间</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>状态</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>处理人</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              操作
            </th>
          </tr>
        </thead>

        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="alarm in alarmData" :key="alarm.id" class="hover:bg-gray-50 transition-colors">
            <!-- 报警ID -->
            <td class="pl-8 pr-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ alarm.serialNumber + '-' + alarm.id}}</div>
            </td>

            <!-- 报警类型 -->
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <div class="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                  :class="getTypeIconBg(alarm.reason)">
                  <i :class="getTypeIcon(alarm.reason)"></i>
                </div>
                <span class="text-sm text-gray-900">{{ alarmTypes[Number(alarm.reason)-1] }}</span>
              </div>
            </td>

            <!-- 位置 -->
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">{{ alarm.address }}</div>
            </td>

            <!-- 时间 -->
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ alarm.alarmTime }}
            </td>

            <!-- 状态 -->
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                :class="getStatusClass(String(alarm.status))">
                {{ statusName[Number(alarm.status)] }}
              </span>
            </td>

            <!-- 处理人 -->
            <td class="px-6 py-4 whitespace-nowrap text-sm">
              <div v-if="alarm.responder" class="flex items-center text-gray-900">
                <!-- <img class="h-6 w-6 rounded-full" :src="alarm.handler.avatar" :alt="alarm.handler.name + '头像'"> -->
                <span class="ml-2">{{ getUserNamer(alarm.responder) }}</span>
              </div>
              <span v-else class="text-gray-500">待分配</span>
            </td>

            <!-- 操作 -->
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button @click="toggleDropdown(alarm.id)" class="text-gray-600 hover:text-gray-900 focus:outline-none"
                aria-haspopup="true" :aria-expanded="activeDropdown === alarm.id">
                更多
                <i class="fa fa-chevron-down ml-1 text-xs transition-transform duration-200"
                  :class="{ 'rotate-180': activeDropdown === alarm.id }"></i>
              </button>

              <!-- 下拉操作菜单 -->
              <div v-if="activeDropdown === alarm.id "
                class="absolute flex flex-col right-6 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-100"
                @click.stop role="menu">
                <button @click="viewAlarmDetails(alarm)"
                  class="w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                  role="menuitem">
                  查看
                </button>

                <button v-if="statusName[Number(alarm.status)] !== '已处理'"
                  @click="handleAlarm(alarm)"
                  class="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                  role="menuitem">
                  {{ statusName[Number(alarm.status)] === '未处理' ? '处理' : '跟进' }}
                </button>

                <button @click="deleteAlarmItem(alarm.id)"
                  class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-800 transition-colors"
                  role="menuitem">
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 摄像头 -->
      <table v-else="alarmDevice === 'camera'" class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th scope="col" class="pl-8 pr-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>摄像头序列号(SN)</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>报警类型</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>报警时间</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>状态</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div class="flex items-center">
                <span>处理人</span>
              </div>
            </th>
            <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              操作
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="alarm in cameraAlarmData" :key="alarm.id" class="hover:bg-gray-50 transition-colors">
            <!-- 设备序列号(SN) -->
            <td class="pl-8 pr-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ alarm.sn }}</div>
            </td>

            <!-- 报警类型 -->
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <!-- <div class="w-8 h-8 rounded-full flex items-center justify-center mr-3">
                  <i :class="getCameraTypeIcon(alarm.alarmType)"></i>
                </div> -->
                <span class="text-sm text-gray-900">{{getCameraAlarmType(alarm.description) }}</span>
              </div>
            </td>
            <!-- 报警时间 -->
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ alarm.alarmTime }}
            </td>

            <!-- 状态 -->
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                :class="getStatusClass(alarm.status)">
                {{ statusName[Number(alarm.status)] }}
              </span>
            </td>

            <!-- 处理人 -->
            <td class="px-6 py-4 whitespace-nowrap text-sm">
              <div v-if="alarm.responder" class="flex items-center text-gray-900">
                <!-- <img class="h-6 w-6 rounded-full" :src="alarm.handler.avatar" :alt="alarm.handler.name + '头像'"> -->
                <span class="ml-2">{{ getUserNamer(alarm.responder) }}</span>
              </div>
              <span v-else class="text-gray-500">待分配</span>
            </td>

            <!-- 操作 -->
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button @click="toggleDropdown(alarm.id)" class="text-gray-600 hover:text-gray-900 focus:outline-none"
                aria-haspopup="true" :aria-expanded="activeDropdown === alarm.id">
                更多
                <i class="fa fa-chevron-down ml-1 text-xs transition-transform duration-200"
                  :class="{ 'rotate-180': activeDropdown === alarm.id }"></i>
              </button>

              <!-- 下拉操作菜单 -->
              <div v-if="activeDropdown === alarm.id "
                class="absolute flex flex-col right-6 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-100"
                @click.stop role="menu">
                <button @click="viewAlarmDetails(alarm)"
                  class="w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                  role="menuitem">
                  查看
                </button>

                <button v-if="statusName[Number(alarm.status)] !== '已处理'"
                  @click="handleAlarm(alarm)"
                  class="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                  role="menuitem">
                  {{ statusName[Number(alarm.status)] === '未处理' ? '处理' : '跟进' }}
                </button>

                <button @click="deleteCameraAlarmItem(alarm.id)"
                  class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-800 transition-colors"
                  role="menuitem">
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between px-4 py-3 sm:px-6 mt-6">
      <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div class="flex items-center space-x-2">
          <button @click="handleCurrentChange(pageNum - 1)" :disabled="pageNum <= 1"
            class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
            上一页
          </button>

          <div class="flex space-x-1">
            <button v-for="page in visiblePages" :key="page" @click="handleCurrentChange(page)" :class="[
              'px-3 py-1 text-sm border rounded w-10',
              page === pageNum
                ? 'border-[#2E54EB] bg-[#2E54EB] text-white'
                : 'border-gray-300 hover:bg-gray-50'
            ]">
              {{ page }}
            </button>
          </div>

          <button @click="handleCurrentChange(pageNum + 1)" :disabled="pageNum >= Math.ceil(total / 10)"
            class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
            下一页
          </button>
        </div>
      </div>
    </div>

    <!-- 高级筛选模态框 -->
    <div v-if="showAdvancedFilter" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="showAdvancedFilter = false"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center">
              <h3 class="text-lg font-semibold text-gray-800">高级筛选</h3>
              <span v-if="hasAdvancedFiltersActive"
                class="ml-2 px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                已激活
              </span>
            </div>
            <div class="flex items-center space-x-2">
              <button v-if="hasAdvancedFiltersActive" @click="resetAdvancedFiltersInModal"
                class="text-red-500 hover:text-red-700 text-sm">
                <i class="fa-solid fa-trash mr-1"></i>
                清除全部
              </button>
              <button @click="showAdvancedFilter = false" class="text-gray-400 hover:text-gray-600">
                <i class="fa-solid fa-times"></i>
              </button>
            </div>
          </div>

          <!-- 当前筛选状态显示 -->
          <div v-if="hasAdvancedFiltersActive" class="bg-blue-50 rounded-lg p-3 mb-4">
            <div class="text-sm text-blue-800 font-medium mb-2">当前激活的筛选条件：</div>
            <div class="space-y-1 text-xs text-blue-600">
              <div v-if="advancedFilters.startDate || advancedFilters.endDate">
                时间范围: {{ advancedFilters.startDate || '不限' }} ~ {{ advancedFilters.endDate || '不限' }}
              </div>
              <div v-if="advancedFilters.types.length > 0">
                报警类型: {{ advancedFilters.types.join(', ') }}
              </div>
              <div v-if="advancedFilters.statuses.length > 0">
                处理状态: {{ advancedFilters.statuses.join(', ') }}
              </div>
              <div v-if="advancedFilters.handler">
                处理人: {{ advancedFilters.handler }}
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <!-- 时间范围选择 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">时间范围</label>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs text-gray-500 mb-1">开始时间</label>
                  <input v-model="advancedFilters.startDate" type="datetime-local"
                    class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                </div>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">结束时间</label>
                  <input v-model="advancedFilters.endDate" type="datetime-local"
                    class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                </div>
              </div>
            </div>

            <!-- 多选报警类型 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">报警类型</label>
              <div class="space-y-2">
                <label v-for="type in alarmTypes" :key="type" class="flex items-center">
                  <input v-model="advancedFilters.types" :value="type" type="checkbox"
                    class="h-4 w-4 text-blue-600 focus:ring-blue-600 border-gray-300 rounded">
                  <span class="ml-2 text-sm text-gray-700">{{ type }}</span>
                </label>
              </div>
            </div>

            <!-- 多选状态 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">处理状态</label>
              <div class="space-y-2">
                <label v-for="status in statusName" :key="status" class="flex items-center">
                  <input v-model="advancedFilters.statuses" :value="status" type="checkbox"
                    class="h-4 w-4 text-blue-600 focus:ring-blue-600 border-gray-300 rounded">
                  <span class="ml-2 text-sm text-gray-700">{{ status }}</span>
                </label>
              </div>
            </div>

            <!-- 处理人筛选 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">处理人</label>
              <select v-model="advancedFilters.handler"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option value="">全部处理人</option>
                <option v-for="handler in handlers" :key="handler.name" :value="handler.name">
                  {{ handler.name }}
                </option>
                <option value="未分配">未分配</option>
              </select>
            </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button @click="resetAdvancedFiltersInModal"
              class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
              重置
            </button>
            <button @click="applyAdvancedFilters"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
              应用筛选
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 处理报警模态框 -->
    <div v-if="showHandleModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="closeHandleModal"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">处理报警</h3>
            <button @click="closeHandleModal" class="text-gray-400 hover:text-gray-600">
              <i class="fa-solid fa-times"></i>
            </button>
          </div>

          <div class="space-y-4">
            <div v-if="alarmDevice === 'device' && currentDetailAlarm " class="bg-gray-50 rounded-lg p-4">
              <div class="flex items-start">
                <div class="w-8 h-8 rounded-full flex items-center justify-center m-auto mr-3 ml-0"
                  :class="getTypeIconBg(currentDetailAlarm.reason)">
                  <i :class="getTypeIcon(currentDetailAlarm.reason)"></i>
                </div>
                <div>
                  <h4 class="font-medium text-gray-800">{{ alarmTypes[Number(currentDetailAlarm.reason)] }}</h4>
                  <p class="text-sm text-gray-600 mt-1">{{ currentDetailAlarm.address }}</p>
                  <p class="text-xs text-gray-500 mt-1">{{ currentDetailAlarm.alarmTime }}</p>
                </div>
              </div>
            </div>
            <div v-else class="flex items-start p-2">
              <!-- 报警类型图标 -->
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center m-auto mr-4 flex-shrink-0 bg-blue-100">
                <i class="fa fa-video-camera text-blue-600"></i>
              </div>

              <!-- 报警信息区域 -->
              <div class="flex-1 min-w-0">
                <!-- 报警类型和序列号（同一行展示） -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-1">
                  <h4 class="font-medium text-gray-800">
                    {{ getCameraAlarmType(currentCameraAlarm.description) }}
                  </h4>
                  <span class="text-xs text-gray-500 mt-1 sm:mt-0">设备序列号: {{ currentCameraAlarm.sn }}</span>
                </div>
                <p class="text-sm text-gray-600 mt-1">报警原因: {{ currentCameraAlarm.alarmReason }}</p>
                <p class="text-xs text-gray-500 mt-2">{{ currentCameraAlarm.alarmTime }}</p>
              </div>
            </div>

            <div v-if="handleAction === 'follow'" class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">操作类型</label>
              <div class="flex space-x-3">
                <label class="flex items-center">
                  <input v-model="handleAction" value="follow" type="radio"
                    class="h-4 w-4 text-blue-600 focus:ring-blue-600 border-gray-300">
                  <span class="ml-2 text-sm text-gray-700">添加处理信息</span>
                </label>
                <label class="flex items-center">
                  <input v-model="handleAction" value="complete" type="radio"
                    class="h-4 w-4 text-blue-600 focus:ring-blue-600 border-gray-300">
                  <span class="ml-2 text-sm text-gray-700">处理完成</span>
                </label>
              </div>
            </div>

            <div v-if="(currentDetailAlarm?.responder || currentCameraAlarm?.responder) && handleAction === 'follow'">
              <label class="block text-sm font-medium text-gray-700 mb-2">历史处理记录</label>
              <div class="bg-gray-50 rounded-lg p-3 mb-4 text-sm text-gray-600 max-h-32 overflow-y-auto">
                {{alarmDevice === 'device'? currentDetailAlarm!.remark :currentCameraAlarm.remark!}}
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                {{ handleAction === 'complete' ? '处理结果' : '处理说明' }}
              </label>

              <textarea v-model="handleNote" rows="3"
                :placeholder="handleAction === 'complete' ? '请输入最终处理结果...' : '请输入处理情况说明...'"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-none"></textarea>
            </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button @click="closeHandleModal" class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
              取消
            </button>
            <button @click="confirmHandleAlarm" :disabled="!handleNote.trim()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed">
              {{ handleAction === 'complete' ? '确认完成' : handleAction === 'follow' ? '确认跟进' : '确认处理' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 查看模态框 -->
    <div v-if="showDetailModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="closeDetailModal"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">报警详情</h3>
            <button @click="closeDetailModal" class="text-gray-400 hover:text-gray-600">
              <i class="fa-solid fa-times"></i>
            </button>
          </div>

          <div v-if="currentDetailAlarm" class="space-y-4">
            <!-- 基本信息 -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="flex items-center ">
                <div class="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                  :class="getTypeIconBg(currentDetailAlarm.reason)">
                  <i :class="getTypeIcon(currentDetailAlarm.reason)"></i>
                </div>
                <div class="flex-1">
                  <h4 class="font-medium text-gray-800">{{ alarmTypes[Number(currentDetailAlarm.reason) - 1] }}</h4>
                  <p class="text-sm text-gray-600 mt-1">{{ currentDetailAlarm.address }}</p>
                  <p class="text-xs text-gray-500">{{ currentDetailAlarm.alarmTime }}</p>
                </div>
                <span class="px-2 py-1 text-xs rounded-full" :class="getStatusClass(currentDetailAlarm.status)">
                  {{ statusName[Number(currentDetailAlarm.status)] }}
                </span>
              </div>
            </div>
          </div>

          <div v-else
            class="flex flex-col sm:flex-row items-start p-4 border rounded-xl shadow-sm bg-white transition-all duration-300 hover:shadow-md">


            <!-- 报警信息区域 -->
            <div class="flex-1 min-w-0 w-full">
              <!-- 顶部信息：报警类型和序列号 -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                <!-- 报警类型图标 -->
                <div
                  class="w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0 bg-blue-100 transition-colors duration-300 hover:bg-blue-200">
                  <i class="fa fa-video-camera text-blue-600 text-xl"></i>
                </div>

                <h4 class="font-semibold text-gray-800 text-lg tracking-tight">
                  {{ getCameraAlarmType(currentCameraAlarm.description) }}
                </h4>
                <span class="text-sm text-gray-500 mt-1 sm:mt-0 font-medium">设备序列号: {{ currentCameraAlarm.sn }}</span>
              </div>
              <!-- 基础信息行 -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mb-4 text-sm">
                <div class="flex items-center py-1">
                  <span class="text-gray-500 mr-2 flex-shrink-0 w-20">报警原因:</span>
                  <span class="text-gray-700 truncate">{{ currentCameraAlarm.alarmReason || '未知' }}</span>
                </div>
                <div class="flex items-center py-1">
                  <span class="text-gray-500 mr-2 flex-shrink-0 w-20">优先级:</span>
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getPriorityClass(currentCameraAlarm.priority)">
                    {{ getPriorityText(currentCameraAlarm.priority) }}
                  </span>
                </div>
                <div class="flex items-center py-1">
                  <span class="text-gray-500 mr-2 flex-shrink-0 w-20">报警时间:</span>
                  <span class="text-gray-700 font-medium">{{ currentCameraAlarm.alarmTime }}</span>
                </div>
                <div class="flex items-center py-1">
                  <span class="text-gray-500 mr-2 flex-shrink-0 w-20">状态:</span>
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getStatusClass(currentCameraAlarm.status)">
                    {{ statusName[Number(currentCameraAlarm.status)] }}
                  </span>
                </div>
              </div>
              <!-- 报警图片 -->
              <div class="my-3">
                <img v-if="currentCameraAlarm.url" :src="imgSrc" class="max-w-full max-h-[85vh] object-contain shadow-2xl">
              </div>

              <!-- 处理中状态显示的信息 -->
              <div v-if="currentCameraAlarm.status === '2'"
                class="mt-3 pt-3 border-t border-gray-100 bg-blue-50 rounded-lg p-3 transition-all duration-300">
                <h5 class="font-medium text-blue-700 mb-2 flex items-center">
                  <i class="fa fa-clock-o mr-2 text-sm"></i>处理信息
                </h5>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <div class="flex items-start">
                    <span class="text-gray-500 mr-2 mt-0.5 flex-shrink-0 w-20">处理备注:</span>
                    <span class="text-gray-700">{{ currentCameraAlarm.remark || '暂无备注' }}</span>
                  </div>
                  <div class="flex items-center">
                    <span class="text-gray-500 mr-2 flex-shrink-0 w-20">处理时间:</span>
                    <span class="text-gray-700">{{ currentCameraAlarm.processingTime || '处理中' }}</span>
                  </div>
                </div>
              </div>

              <!-- 已处理状态显示的信息 -->
              <div v-else-if="currentCameraAlarm.status === '1'"
                class="mt-3 pt-3 border-t border-gray-100 bg-green-50 rounded-lg p-3 transition-all duration-300">
                <h5 class="font-medium text-green-700 mb-2 flex items-center">
                  <i class="fa fa-check-circle mr-2 text-sm"></i>处理结果
                </h5>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <div class="flex items-start">
                    <span class="text-gray-500 mr-2 mt-0.5 flex-shrink-0 w-20">处理结果:</span>
                    <span class="text-gray-700">{{ currentCameraAlarm.result || '未记录' }}</span>
                  </div>
                  <div class="flex items-center">
                    <span class="text-gray-500 mr-2 flex-shrink-0 w-20">完成时间:</span>
                    <span class="text-gray-700">{{ currentCameraAlarm.processingTime || '--' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end mt-2">
            <button @click="closeDetailModal"
              class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';
import { 
  getAlarmList, 
  getAlarmStatistics, 
  handleAlarm as handleAlarmAPI,
  getAlarmType,
  // getHandlers,
  deleteAlarm,
  getCameraAlarmList,
  handlCameraAlarm,
  getImages,
  deleteCameraAlarm
} from '../../api/baojing/baojing';
import { useAlarmStore } from '../../store/alarm';
import { AlarmItem, AlarmStatistics, AlarmTypesResponse, HandleAlarmParams } from '../../api/baojing/type';
import { useEnvStore } from '@/store/environment';
import { getUserList } from '@/api/user/user';


interface chartData {
  intrudeAlarm:number;
  smokeAlarm:number;
  temperatureAlarm:number;
  humidityAlarm:number;
  currentAlarm:number;
  doorAlarm:number;
  offlineAlarm:number;
  voltageAlarm:number;
}


// 如有其它字段加上去
const route = useRoute();
// const userStore = useUserStore();
const alarmStore = useAlarmStore();

// 注册 Chart.js 组件
ChartJS.register(ArcElement, Tooltip, Legend, DoughnutController);

// 接口定义已从API type文件导入

// 响应式数据
const alarmTypeChart = ref<ChartJS | null>(null);
const alarmTypeChartRef = ref<HTMLCanvasElement>();
const isMounted = ref(false);
const loading = ref(false);

// 筛选和搜索状态
const searchText = ref('');
const statusFilter = ref('');
const typeFilter = ref('');
const timeFilter = ref('');
const alarmDevice = ref('device')
const activeDropdown = ref()

// 高级筛选状态
const showAdvancedFilter = ref(false);
const advancedFilters = ref({
  startDate: '',
  endDate: '',
  types: [] as string[],
  statuses: [] as string[],
  handler: ''
});

// 处理模态框状态
const showHandleModal = ref(false);
const showDetailModal = ref(false);
const currentCameraAlarm = ref<any>()
const currentDetailAlarm = ref<AlarmItem | null>(null);
const handleNote = ref('');
const handleAction = ref<'handle' | 'follow' | 'complete'>('handle');

// 选项数据
const statusName = ['未处理','已处理','处理中']
const handlers = ref<{ name: string; avatar: string }[]>([]);

// 报警数据
const alarmData = ref<AlarmItem[]>([]);
const cameraAlarmData = ref<any[]>()
const alarmTypes = ref<string[]>([]);
const responderList = ref()
const alarmCount = ref<AlarmStatistics>()
const total = ref(0);
const temData = ref()
const imgSrc = ref<string>("")

// 报警类型统计数据（从API获取）
const alarmTypeStatsData = ref<AlarmTypesResponse[]>([]);
// 检测是否有激活的高级筛选
const hasAdvancedFiltersActive = computed(() => {
  return advancedFilters.value.startDate || 
          advancedFilters.value.endDate || 
          advancedFilters.value.types.length > 0 || 
          advancedFilters.value.statuses.length > 0 || 
          advancedFilters.value.handler;
});

// 计算图表数据（直接使用从API获取的统计数据）
const chartData = computed(() => {

  if (!temData) {
    // 如果没有数据，显示空状态
    return {
      labels: ['暂无数据'],
      data: [1],
      backgroundColor: ['#E5E7EB']
    };
  }

  // 直接使用API返回的统计数据
  const labels = ['入侵报警','烟雾报警','温度报警','湿度报警','电流报警','门禁报警','离线报警','电压报警'];
  
  const data = temData.value.map((item: { count: any; }) => item.count);

  // 定义颜色映射
  const colorMap: { [key: string]: string } = {
    '入侵报警': '#FF0000',
    '烟雾报警': '#FF5733', 
    '温度报警': '#FFC300',
    '湿度报警': '#3498DB',
    '电流报警': '#9B59B6',
    '门禁报警': '#2ECC71',
    '离线报警': '#7F8C8D',
    '电压报警': '#E74C3C',
  };

  const backgroundColor = labels.map(label => colorMap[label] || '#94A3B8');

  return {
    labels,
    data,
    backgroundColor
  };
});

// 加载报警数据
const loadAlarmData = async () => {
  if (loading.value) return;
  loading.value = true;

  const params = {
      pageNum: pageNum.value,
      pageSize: 10,
      status:statusFilter.value,
      reason:typeFilter.value,
      ...(searchText.value ? { alarmId: searchText.value } : {})
  }
  try {
    const response = await getAlarmList(params);
    
    alarmData.value = response.records;

    total.value = response.total;
    // 数据加载完成后，如果图表还未初始化，则初始化图表
    await nextTick();
    if (isMounted.value && !alarmTypeChart.value) {
      initCharts();
    }
  } catch (error) {
    console.error('加载报警数据失败:', error);
    alert('加载报警数据失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};
const loadCameraAlarm = async () => {
  try{
    const params = {
      pageNum:pageNum.value,
      pageSize:10,
      ...(statusFilter.value ? { status: statusFilter.value } : {})
    }
    const res = await getCameraAlarmList(params)

    if(res){
      cameraAlarmData.value = res.records.map(alarm => ({
      ...alarm,
      status: alarm.status ?? '0'
      }));
      total.value = res.total

    }
  }catch(error){
    console.log(error,'获取摄像头报警失败')
  }
}

//将id转换为uerName
const getUserNamer = (responder:string)=>{ return responderList.value.find((u: { userId: string; }) => u.userId === responder).username  }

const toggleDropdown = (alarmId: string) => {
  activeDropdown.value = activeDropdown.value === alarmId ? null : alarmId
}

//加载处理人信息
const loadResponderList =  async () => {
  try{
    const res = await getUserList()
    responderList.value = res
  }catch(error){
    console.log(error)
  }
}

// 加载设备报警类型数据
const loadAlarmTypeStats = async () => {
  try {
    const typesData = await getAlarmType();
    alarmTypeStatsData.value = typesData;
  } catch (error) {
    console.error('加载报警类型统计数据失败:', error);
  }
};

// 加载基础数据
const loadBaseData = async () => {
  try {
    const [typesData,Count] = await Promise.all([
      //报警类型数据
      getAlarmType(),
      //统计数据（包含类型统计数据和状态统计数据）
      getAlarmStatistics()
    ]);

    // 从AlarmTypeStats数组中提取类型名称
    alarmTypes.value = typesData.map(item => item.alarmTypeName);

    //获取统计数据
    alarmCount.value = Count
    total.value = Count.totalAlarm

    //筛选出类型的统计数据
    const filterData = Object.assign({}, {
      intrudeAlarm: alarmCount.value.intrudeAlarm,
      smokeAlarm:alarmCount.value.smokeAlarm,
      temperatureAlarm:alarmCount.value.temperatureAlarm,
      humidityAlarm:alarmCount.value.humidityAlarm,
      currentAlarm:alarmCount.value.currentAlarm,
      doorAlarm:alarmCount.value.doorAlarm,
      offlineAlarm:alarmCount.value.offlineAlarm,
      voltageAlarm:alarmCount.value.voltageAlarm
    })as chartData

    //将类型转换为数组对象，以便生成图标
    temData.value = Object.entries(filterData).map(([key, value]) => ({
      name: key,
      count: value
    }));

  } catch (error) {
    console.error('加载基础数据失败:', error);
  }
};

// 初始化图表
const initCharts = () => {
  if (!alarmTypeChartRef.value || !isMounted.value) return;
  
  try {
    // 如果已有实例，先销毁
    if (alarmTypeChart.value) {
      alarmTypeChart.value.destroy();
      alarmTypeChart.value = null;
    }
    
    const ctx = alarmTypeChartRef.value.getContext('2d');
    if (!ctx) {
      console.error('无法获取图表canvas上下文');
      return;
    }

    // 确保图表数据有效
    if (!chartData.value || !chartData.value.labels || !chartData.value.data) {
      console.error('图表数据无效');
      return;
    }
    
    alarmTypeChart.value = new ChartJS(ctx, {
      type: 'doughnut',
      data: {
        labels: [...chartData.value.labels],
        datasets: [{
          data: [...chartData.value.data],
          backgroundColor: [...chartData.value.backgroundColor],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              boxWidth: 12,
              padding: 20,
              font: {
                size: 12
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context: any) {
                const label = context.label || '';
                const value = context.raw || 0;
                const total = context.dataset.data.reduce((acc: number, val: number) => acc + val, 0);
                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        },
        cutout: '70%'
      }
    });
  } catch (error) {
    console.error('初始化报警图表失败:', error);
    alarmTypeChart.value = null;
  }
};

// 更新图表数据
const updateChartData = () => {
  // 简化图表更新逻辑，直接重新初始化图表
  if (isMounted.value && alarmTypeChartRef.value) {
    try {
      // 销毁现有图表实例
      if (alarmTypeChart.value) {
        alarmTypeChart.value.destroy();
        alarmTypeChart.value = null;
      }
      
      // 重新初始化图表
      nextTick(() => {
        if (isMounted.value) {
          initCharts();
        }
      });
    } catch (error) {
      console.error('更新图表失败:', error);
    }
  }
};

// 工具方法
const getTypeIcon = (reason: string) => {
  const iconMap: { [key: string]: string } = {
    '0':'fa-solid fa-wifi-slash text-[#FFFFFF]',
    '1':'fa-solid fa-fire text-[#D35400]',
    '2':'fa-solid fa-droplet text-[#FFFFFF]',
    '3':'fa-solid fa-droplet text-[#FFFFFF]',
    '4':'fa-solid fa-toggle-off text-[#FFFFFF]',
    '5':'fa-solid fa-bolt text-[#F1C40F]',
    '6':'fa-solid fa-bolt-lightning text-[#8E44AD]',
    '7':'fa-solid fa-tachometer-alt text-[#F5DEB3]',
    '8':'fa-solid fa-temperature-high text-[#C0392B]',
    '9':'fa-solid fa-fire-alt text-[#F1C40F]',
    '10':'fa-solid fa-plug text-[#008080]',
    '11':'fa-solid fa-door-open text-[#FFFFFF]',
    '12':'fa-solid fa-video text-[#3498DB]',
  };
  return iconMap[reason] || 'fa-solid fa-bell text-gray-600';
};

const getTypeIconBg = (reason: string) => {
  const bgMap: { [key: string]: string } = {
    '0':'bg-[#7F8C8D]',
    '1':'bg-[#FF5733]',
    '2':'bg-[#FF9F43]',
    '3':'bg-[#3498DB]',
    '4':'bg-[#2980B9]',
    '5':'bg-[#8E44AD]',
    '6':'bg-[#9B59B6]',
    '7':'bg-[#8B4513]',
    '8':'bg-[#E67E22]',
    '9':'bg-[#FF3300]',
    '10':'bg-[#00FFFF]',
    '11':'bg-[#2ECC71]',
    '12':'bg-[#34495E]',

  };
  return bgMap[reason] || 'bg-gray-600/10';
};

const getStatusClass = (status: string) => {
  const classMap: { [key: string]: string } = {
    '0': 'bg-red-600/10 text-red-600',
    '1': 'bg-green-600/10 text-green-600',
    '2': 'bg-yellow-500/10 text-yellow-500',
  };
  return classMap[status] || 'bg-gray-600/10 text-gray-600';
};

const showImg = async (url:string)=>{
  try {
    const res = await getImages({filename:url})
    console.log(res instanceof Blob, '是否为Blob类型'); // 此时应该输出true
    return URL.createObjectURL(res);
  } catch (error) {
    console.error('获取图片失败', error);
    return ''
  }
}

// 获取优先级样式类
const getPriorityText = (priority: string) => {
  switch(Number(priority)) {
    case 4:
      return '高';
    case 3:
      return '中';
    case 2:
      return '低';
    default:
      return '未知';
  }
}
const getPriorityClass = (priority:string) => {
  switch(Number(priority)) {
    case 4:
      // 高优先级：红色背景，白色文字
      return 'bg-red-100 text-red-800';
    case 3:
      // 中优先级：黄色背景，棕色文字
      return 'bg-yellow-100 text-yellow-800';
    case 2:
      // 低优先级：绿色背景，深绿色文字
      return 'bg-green-100 text-green-800';
    default:
      // 未知优先级：灰色背景
      return 'bg-gray-100 text-gray-800';
  }
}

//获取报警类型
const getCameraAlarmType = (description:string) => {
  switch(description) {
    case `"Humanoid detection alarm"`:
      return '人形检测报警';
    case '':
      return '报警类型2';
    case '':
      return '报警类型3';
    default:
      return '报警类型4';
  }
}

// 处理设备报警
const handleAlarm = (alarm:any) => {
  console.log(`处理报警 ID: ${alarm.id}`);
  
  if(alarmDevice.value === 'device'){
    currentDetailAlarm.value = alarm;
  }else{
    currentCameraAlarm.value = alarm
  }
  handleNote.value = '';
  
  if (String(alarm.status) === '0') {
    handleAction.value = 'handle';
  } else if (String(alarm.status) === '2') {
    handleAction.value = 'follow';
  } else {
    handleAction.value = 'complete';
  }
  
  showHandleModal.value = true;
};

// 确认处理设备报警
const confirmHandleAlarm = async () => {
  if ((currentDetailAlarm.value || currentCameraAlarm.value ) && handleNote.value.trim()) {
    let statues = currentDetailAlarm.value ? currentDetailAlarm.value.status : currentCameraAlarm.value.status
    statues = statues === '0' ? '2' : statues === '2' && handleAction.value === 'complete' ? '1' : statues
    try {
      const data = {
        id: Number(currentDetailAlarm.value ? currentDetailAlarm.value.id : currentCameraAlarm.value.id),
        status: currentDetailAlarm.value ? Number(statues) : String(statues),
      }as HandleAlarmParams;

      if(handleAction.value === 'complete'){
        data.result = handleNote.value
      }else{
        data.remark = handleNote.value
      }

      if(alarmDevice.value === 'device'){
        const updatedAlarm = await handleAlarmAPI(data);
        if(updatedAlarm){
          await loadAlarmData()
        }
      }else{
        data.result = handleNote.value
        const updatedCameraAlarm = await handlCameraAlarm(data);
        if(updatedCameraAlarm){
          await loadCameraAlarm()
        }
      }
      // 重新加载报警类型统计数据以更新图表
      closeHandleModal();
      console.log('操作成功');
    } catch (error: any) {
      console.error('处理报警失败:', error);
      alert(error.message || '操作失败，请稍后重试');
    } finally {
      loading.value = false;
    }
  }
};

// 关闭处理模态框
const closeHandleModal = () => {
  showHandleModal.value = false;
  currentDetailAlarm.value = null;
  handleNote.value = '';
};

// 查看报警详情
const viewAlarmDetails = async (alarm: any) => {

  if(alarmDevice.value === 'device'){
    currentDetailAlarm.value = alarm;
  }else{
    currentCameraAlarm.value = alarm
    imgSrc.value = await showImg(alarm.url)
  }
  showDetailModal.value = true;
};

// 关闭详情模态框
const closeDetailModal = () => {
  showDetailModal.value = false;
  currentDetailAlarm.value = null;
};

// 高级筛选方法
const applyAdvancedFilters = () => {
  // 应用高级筛选时，清空基本筛选器以避免冲突
  searchText.value = '';
  statusFilter.value = '';
  typeFilter.value = '';
  timeFilter.value = '';
  
  showAdvancedFilter.value = false;
  // console.log('应用高级筛选:', advancedFilters.value);
};



// 重置所有筛选条件的核心逻辑
const resetAllFiltersCore = () => {
  advancedFilters.value = {
    startDate: '',
    endDate: '',
    types: [],
    statuses: [],
    handler: ''
  };
  
  searchText.value = '';
  statusFilter.value = '';
  typeFilter.value = '';
  timeFilter.value = '';
};

// 在模态框内重置筛选（不关闭模态框）
const resetAdvancedFiltersInModal = () => {
  resetAllFiltersCore();
};

// 处理新报警
const handleNewAlarm = async (newAlarm: AlarmItem) => {
  console.log(' Baojing收到新报警:', newAlarm);
  
  if (!newAlarm || !newAlarm.id) {
    console.error(' 新报警数据无效:', newAlarm);
    return;
  }
  
  // 检查是否已存在相同ID的报警
  const existingIndex = alarmData.value.findIndex(alarm => alarm.id === newAlarm.id);
  if (existingIndex !== -1) {
    console.log(' 报警已存在，跳过添加:', newAlarm.id);
    return;
  }
  
  // 将新报警添加到列表顶部
  alarmData.value.unshift(newAlarm);
  total.value += 1;
  
  console.log('✅ 新报警已添加到列表，当前总数:', alarmData.value.length);
  // 重新加载报警类型统计数据以更新图表
  await loadAlarmTypeStats();
  
  // 显示通知
  showNewAlarmNotification(newAlarm);
};

// 显示新报警通知
const showNewAlarmNotification = (alarm: AlarmItem) => {
  // 简单的浏览器通知
  if ('Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(`新报警: ${alarm.type}`, {
        body: `位置: ${alarm.address}\n序列号: ${alarm.serialNumber}`,
        icon: '/favicon.ico',
        tag: alarm.id
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(`新报警: ${alarm.type}`, {
            body: `位置: ${alarm.address}\n序列号: ${alarm.serialNumber}`,
            icon: '/favicon.ico',
            tag: alarm.id
          });
        }
      });
    }
  }
  
  // 控制台提示
  console.log(` 新报警通知: ${alarm.type} - ${alarm.address}`);
};

// 删除单个报警
const deleteAlarmItem = async (alarmId: string) => {
  if (confirm('确定要删除这条报警记录吗？')) {
    try {
    await deleteAlarm({id:alarmId});
    
    // 重新加载报警类型统计数据以更新图表
    await loadAlarmTypeStats();
    
    //重新加载列表
    await loadAlarmData();
    
    alert('删除成功');
  } catch (error: any) {
    console.error('删除报警失败:', error);
    alert(error.message || '删除失败，请稍后重试');
  }
  }
};

//删除摄像头报警
const deleteCameraAlarmItem = async(alarmId:string) => {
  if (confirm('确定要删除这条摄像头报警记录吗？')) {
    try {
    await deleteCameraAlarm({id:alarmId});
    
    // 重新加载报警类型统计数据以更新图表
    await loadAlarmTypeStats();

    //重新加载列表
    await loadCameraAlarm()
    
    alert('删除成功');
  } catch (error: any) {
    console.error('删除报警失败:', error);
    alert(error.message || '删除失败，请稍后重试');
  } finally {
    loading.value = false;
  }
  }
}

//全局搜索
const envStore = useEnvStore()



//  =========== 页码 ============
const pageNum = ref(1)
const totalPages = computed(() => Math.ceil(total.value / 10))

const handleCurrentChange = (page: number) => {
  if (page >= 1 && page <= total.value) {
    pageNum.value = page
  }
}
const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, pageNum.value - 2)
  const end = Math.min(totalPages.value, pageNum.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})



// 监听路由参数变化 
watch(() => route.query, (newQuery) => {
  if (newQuery.action === 'handle' && newQuery.id) {
    const alarm = alarmData.value.find(item => item.id.includes(newQuery.id as string));
    if (alarm) {
      handleAlarm(alarm);
    }
  }
}, { immediate: true });

// 监听筛选条件变化
let debounceTimer: number | null = null

watch([pageNum, statusFilter, typeFilter, searchText,alarmDevice],
  () => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
    debounceTimer = window.setTimeout(() => {
      if(alarmDevice.value === 'device'){
        loadAlarmData()
      }else{
        loadCameraAlarm()
      }
    }, 400) // 等待 400ms 再触发
    if(alarmDevice.value === 'device'){
      setTimeout(() => {
        if (isMounted.value) {
          initCharts();
        }
      }, 100);
    }
  }
)
// 监听报警类型统计数据变化，自动更新图表
watch(() => alarmTypeStatsData.value, () => {
  // 延迟更新图表，确保图表已经初始化
  nextTick(() => {
    updateChartData();
  });
  
}, { deep: true });

// ===========生命周期钩子============
onMounted(async () => {
  await getImages({filename:'/home/alarm/camera_34020000001320000075/snapshot_1758782570068.jpg'})
  loadResponderList()
  loadCameraAlarm()
  isMounted.value = true;

  //全局搜索
  if(envStore.globalSearch){
    searchText.value = envStore.globalSearch
    envStore.globalSearch = ''
  }
  
  // 添加新报警监听器
  alarmStore.addNewAlarmListener(handleNewAlarm);
  
  // 加载基础数据
  await loadBaseData();
  
  // 加载报警数据和统计数据
  await Promise.all([
    loadAlarmData(),
    loadBaseData(),
  ]);
  
  // 等待DOM完全渲染
  await nextTick();
  
  // 延迟初始化图表，确保组件完全挂载和数据加载完成
  setTimeout(() => {
    if (isMounted.value) {
      initCharts();
    }
  }, 100);
});

onUnmounted(() => {
  isMounted.value = false;
  
  // 移除新报警监听器
  alarmStore.removeNewAlarmListener(handleNewAlarm);
  
  // 销毁图表以防止内存泄漏
  if (alarmTypeChart.value) {
    try {
      alarmTypeChart.value.destroy();
    } catch (error) {
      console.error('销毁报警图表失败:', error);
    }
    alarmTypeChart.value = null;
  }
});
</script>

<style scoped>
.shadow-card {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}
</style>