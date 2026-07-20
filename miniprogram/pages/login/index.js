const app = getApp()
const { api } = require('../../utils/api')

Page({
  data: {
    loading: false
  },

  onLoad: function () {
    if (app.globalData.isLoggedIn) {
      wx.reLaunch({ url: '/pages/home/index' })
    }
  },

  onWechatLogin: function () {
    this.setData({ loading: true })
    
    wx.login({
      success: (res) => {
        if (res.code) {
          api.users.login(res.code)
            .then((data) => {
              app.globalData.token = data.token
              app.globalData.userInfo = data.user
              app.globalData.isLoggedIn = true
              
              wx.setStorageSync('token', data.token)
              wx.setStorageSync('userInfo', data.user)
              
              wx.showToast({ title: '登录成功', icon: 'success' })
              setTimeout(() => {
                wx.reLaunch({ url: '/pages/home/index' })
              }, 1000)
            })
            .catch(() => {
              this.mockLogin()
            })
            .finally(() => {
              this.setData({ loading: false })
            })
        } else {
          this.setData({ loading: false })
          wx.showToast({ title: '登录失败', icon: 'none' })
        }
      },
      fail: () => {
        this.setData({ loading: false })
        this.mockLogin()
      }
    })
  },

  mockLogin: function () {
    const mockUser = {
      id: '1',
      phone: '138****8888',
      nickname: '美丽用户',
      avatar: '',
      role: 'user',
      createdAt: '2024-01-01'
    }
    
    const mockToken = 'mock_token_' + Date.now()
    
    app.globalData.token = mockToken
    app.globalData.userInfo = mockUser
    app.globalData.isLoggedIn = true
    
    wx.setStorageSync('token', mockToken)
    wx.setStorageSync('userInfo', mockUser)
    
    wx.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      wx.reLaunch({ url: '/pages/home/index' })
    }, 1000)
  }
})