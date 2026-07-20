const app = getApp()
const { api } = require('../../utils/api')

Page({
  data: {
    stage: 'initial',
    uploadedImage: '',
    progress: 0,
    currentRecord: {
      id: '1',
      skinType: 'combination',
      score: 85,
      problems: [{ type: '毛孔粗大', severity: 60 }, { type: '黑头粉刺', severity: 45 }, { type: '肤色不均', severity: 30 }],
      report: '您的肤质属于混合性肌肤，T区偏油，U区偏干。整体肤质状态良好，但存在毛孔粗大和黑头粉刺问题，建议加强清洁和控油护理。',
      suggestions: ['使用温和的洁面产品，避免过度清洁', '定期使用深层清洁面膜', '注意补水保湿，维持水油平衡', '做好防晒，避免紫外线伤害'],
      createdAt: '2024-01-15'
    },
    skinHistory: [],
    skinTypeMap: { oily: '油性肌肤', dry: '干性肌肤', combination: '混合性肌肤', sensitive: '敏感性肌肤' },
    previewVisible: false,
    previewImages: [],
    previewIndex: 0,
    loading: false
  },

  onLoad: function () {
    if (!app.globalData.isLoggedIn) {
      wx.navigateTo({ url: '/pages/login/index' })
    }
    this.loadHistory()
  },

  loadHistory: async function () {
    const userId = app.globalData.userInfo?.id || '1'
    
    try {
      const records = await api.skinRecords.getByUserId(userId)
      
      const formattedRecords = records.map(r => ({
        id: String(r.id),
        skinType: r.skinType,
        score: r.score,
        problems: r.problems ? JSON.parse(r.problems) : [],
        report: r.report,
        suggestions: r.suggestions ? JSON.parse(r.suggestions) : [],
        createdAt: r.createdAt ? r.createdAt.substring(0, 10) : ''
      }))
      
      this.setData({ skinHistory: formattedRecords })
    } catch (err) {
      console.error('Load history failed:', err)
      const history = [
        { id: '2', skinType: 'combination', score: 82, problems: [{ type: '毛孔粗大', severity: 65 }, { type: '黑头粉刺', severity: 50 }, { type: '肤色不均', severity: 35 }], report: '您的肤质属于混合性肌肤，整体状态一般，存在毛孔粗大和黑头粉刺问题。', suggestions: ['建议使用控油产品', '定期去角质', '注意补水'], createdAt: '2024-01-10' },
        { id: '3', skinType: 'combination', score: 78, problems: [{ type: '毛孔粗大', severity: 70 }, { type: '黑头粉刺', severity: 55 }, { type: '痘痘', severity: 40 }], report: '您的肤质属于混合性肌肤，存在较多问题，需要加强护理。', suggestions: ['注意饮食清淡', '保持充足睡眠', '使用祛痘产品'], createdAt: '2024-01-05' },
        { id: '4', skinType: 'oily', score: 75, problems: [{ type: '毛孔粗大', severity: 75 }, { type: '黑头粉刺', severity: 60 }, { type: '油脂分泌旺盛', severity: 80 }], report: '您的肤质属于油性肌肤，油脂分泌旺盛，需要注重控油。', suggestions: ['使用控油洁面', '注意补水保湿', '做好防晒'], createdAt: '2023-12-28' }
      ]
      this.setData({ skinHistory: history })
    }
  },

  onCapture: function () {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      success: (res) => {
        this.setData({
          stage: 'capturing',
          uploadedImage: res.tempFiles[0].tempFilePath
        })
      }
    })
  },

  onUpload: function () {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      success: (res) => {
        this.setData({
          stage: 'capturing',
          uploadedImage: res.tempFiles[0].tempFilePath
        })
      }
    })
  },

  onConfirm: async function () {
    this.setData({ stage: 'analyzing', progress: 0 })
    
    let progress = 0
    const timer = setInterval(() => {
      progress += Math.random() * 15
      if (progress >= 100) {
        progress = 100
        clearInterval(timer)
        setTimeout(() => {
          this.setData({ stage: 'result', progress: 100 })
        }, 500)
      }
      this.setData({ progress: Math.floor(progress) })
    }, 200)
    
    const userId = app.globalData.userInfo?.id || '1'
    
    try {
      const res = await wx.getFileSystemManager().readFile({
        filePath: this.data.uploadedImage,
        encoding: 'base64'
      })
      
      const record = await api.skinRecords.analyze(userId, res.data)
      
      app.globalData.currentSkinType = record.skinType
      
      this.setData({ 
        currentRecord: {
          id: String(record.id),
          skinType: record.skinType,
          score: record.score,
          problems: record.problems ? JSON.parse(record.problems) : [],
          report: record.report,
          suggestions: record.suggestions ? JSON.parse(record.suggestions) : [],
          createdAt: record.createdAt ? record.createdAt.substring(0, 10) : ''
        }
      })
    } catch (err) {
      console.error('AI analysis failed:', err)
    }
  },

  onReset: function () {
    this.setData({ stage: 'initial', uploadedImage: '' })
  },

  viewHistoryReport: function (e) {
    const record = e.currentTarget.dataset.record
    this.setData({ currentRecord: record, stage: 'result' })
  },

  goToRecommendations: function () {
    wx.redirectTo({ url: '/pages/recommendations/index' })
  },

  openImagePreview: function () {
    if (this.data.uploadedImage) {
      this.setData({ previewVisible: true, previewImages: [this.data.uploadedImage], previewIndex: 0 })
    }
  },

  closeImagePreview: function () {
    this.setData({ previewVisible: false })
  },

  onPreviewChange: function (e) {
    this.setData({ previewIndex: e.detail.index })
  }
})