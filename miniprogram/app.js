App({
  globalData: {
    userInfo: null,
    token: '',
    isLoggedIn: false,
    currentSkinType: 'combination'
  },

  onLaunch: function () {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    
    if (token && userInfo) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
      this.globalData.isLoggedIn = true
      
      wx.reLaunch({
        url: '/pages/home/index'
      })
    }
  },

  login: function (callback) {
    wx.login({
      success: (res) => {
        if (res.code) {
          wx.request({
            url: 'http://localhost:8080/api/users/login',
            method: 'POST',
            data: {
              code: res.code
            },
            success: (response) => {
              if (response.data.code === 200) {
                this.globalData.token = response.data.data.token
                this.globalData.userInfo = response.data.data.user
                this.globalData.isLoggedIn = true
                
                wx.setStorageSync('token', response.data.data.token)
                wx.setStorageSync('userInfo', response.data.data.user)
                
                if (callback) callback(true)
              } else {
                if (callback) callback(false)
              }
            },
            fail: () => {
              this.mockLogin(callback)
            }
          })
        } else {
          if (callback) callback(false)
        }
      },
      fail: () => {
        this.mockLogin(callback)
      }
    })
  },

  mockLogin: function (callback) {
    const mockUser = {
      id: '1',
      phone: '138****8888',
      nickname: '美丽用户',
      avatar: '',
      role: 'user',
      createdAt: '2024-01-01'
    }
    
    const mockToken = 'mock_token_' + Date.now()
    
    this.globalData.token = mockToken
    this.globalData.userInfo = mockUser
    this.globalData.isLoggedIn = true
    
    wx.setStorageSync('token', mockToken)
    wx.setStorageSync('userInfo', mockUser)
    
    if (callback) callback(true)
  },

  logout: function () {
    this.globalData.token = ''
    this.globalData.userInfo = null
    this.globalData.isLoggedIn = false
    
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
  }
})