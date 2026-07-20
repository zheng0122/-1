const app = getApp()
const { api } = require('../../utils/api')

Page({
  data: {
    user: null,
    skinRecord: null,
    orders: [],
    favorites: [],
    orderStatusCounts: [],
    skinTypeMap: { oily: '油性肌肤', dry: '干性肌肤', combination: '混合性肌肤', sensitive: '敏感性肌肤' },
    loading: false
  },

  onLoad: function () {
    if (!app.globalData.isLoggedIn) {
      wx.navigateTo({ url: '/pages/login/index' })
      return
    }
    
    this.loadData()
  },

  loadData: async function () {
    this.setData({ loading: true })
    
    const userId = app.globalData.userInfo?.id || '1'
    
    try {
      const [user, orders, favorites, skinRecords, orderCounts] = await Promise.all([
        api.users.getById(userId),
        api.orders.getByUserId(userId),
        api.favorites.getByUserId(userId),
        api.skinRecords.getByUserId(userId),
        api.orders.count(userId)
      ])

      const formattedOrders = orders.map(o => ({
        id: String(o.id),
        productName: o.product?.name || '未知产品',
        price: o.price,
        status: o.status || '待付款',
        time: o.createdAt ? o.createdAt.substring(0, 10) : '未知时间'
      }))

      const favoriteIds = favorites.map(f => String(f.id))

      const latestSkinRecord = skinRecords.length > 0 ? skinRecords[0] : null
      
      const counts = [
        { status: '待付款', count: orderCounts['待付款'] || 0 },
        { status: '待发货', count: orderCounts['待发货'] || 0 },
        { status: '待收货', count: orderCounts['待收货'] || 0 },
        { status: '已完成', count: orderCounts['已完成'] || 0 }
      ]

      this.setData({ 
        user: user,
        skinRecord: latestSkinRecord ? {
          id: String(latestSkinRecord.id),
          score: latestSkinRecord.score,
          skinType: latestSkinRecord.skinType,
          createdAt: latestSkinRecord.createdAt ? latestSkinRecord.createdAt.substring(0, 10) : ''
        } : null,
        orders: formattedOrders,
        favorites: favoriteIds,
        orderStatusCounts: counts
      })
    } catch (err) {
      console.error('Load profile data failed:', err)
      this.loadMockData()
    } finally {
      this.setData({ loading: false })
    }
  },

  loadMockData: function () {
    const user = app.globalData.userInfo || {
      id: '1',
      phone: '138****8888',
      nickname: '美丽用户',
      avatar: '',
      age: 25,
      gender: '女',
      role: 'user',
      createdAt: '2024-01-01'
    }

    const skinRecord = {
      id: '1',
      score: 85,
      skinType: 'combination',
      createdAt: '2024-01-15'
    }

    const orders = [
      { id: '1', productName: '臻颜修护精华液', price: 1590, status: '已完成', time: '2024-01-10' },
      { id: '2', productName: '水润保湿面霜', price: 890, status: '已发货', time: '2024-01-12' },
      { id: '3', productName: '控油清爽乳液', price: 450, status: '待付款', time: '2024-01-14' }
    ]

    const favorites = wx.getStorageSync('favorites') || []

    const orderStatusCounts = [
      { status: '待付款', count: 1 },
      { status: '待发货', count: 0 },
      { status: '待收货', count: 1 },
      { status: '已完成', count: 1 }
    ]

    this.setData({ user, skinRecord, orders, favorites, orderStatusCounts })
  },

  goToSkinTest: function () {
    wx.redirectTo({ url: '/pages/skin-test/index' })
  },

  goToRecommendations: function () {
    wx.redirectTo({ url: '/pages/recommendations/index' })
  },

  logout: function () {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout()
          wx.reLaunch({ url: '/pages/login/index' })
        }
      }
    })
  },

  viewOrderDetail: function (e) {
    const orderId = e.currentTarget.dataset.orderid
    wx.showToast({ title: `查看订单 ${orderId}`, icon: 'none' })
  },

  viewFavorites: function () {
    wx.redirectTo({ url: '/pages/recommendations/index' })
  },

  editProfile: function () {
    wx.showToast({ title: '编辑个人资料', icon: 'none' })
  },

  viewHistoryReports: function () {
    wx.showToast({ title: '查看历史报告', icon: 'none' })
  }
})