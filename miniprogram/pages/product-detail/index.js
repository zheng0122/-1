const app = getApp()
const { api } = require('../../utils/api')

Page({
  data: {
    product: null,
    isFavorite: false,
    prices: [],
    previewVisible: false,
    previewImages: [],
    previewIndex: 0,
    defaultImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=skincare%20product%20placeholder%20elegant%20minimal&image_size=square',
    loading: false
  },

  onLoad: function (options) {
    const productId = options.id
    this.loadProduct(productId)
    this.loadPrices(productId)
    this.checkFavorite(productId)
  },

  loadProduct: async function (productId) {
    this.setData({ loading: true })
    
    try {
      const product = await api.products.getById(productId)
      
      const formattedProduct = {
        id: String(product.id),
        name: product.name,
        brand: product.brand,
        price: product.price,
        description: product.description,
        imageUrl: product.imageUrl,
        suitableSkin: product.suitableSkin ? product.suitableSkin.split(',') : [],
        effects: product.effects ? product.effects.split(',') : [],
        category: product.category || '护肤'
      }
      
      this.setData({ product: formattedProduct })
    } catch (err) {
      console.error('Load product failed:', err)
      this.loadMockProduct(productId)
    } finally {
      this.setData({ loading: false })
    }
  },

  loadMockProduct: function (productId) {
    const products = [
      { id: '1', name: '臻颜修护精华液', brand: 'SK-II', price: 1590, description: '蕴含高浓度PITERA精华，深层修护肌肤，提升肌肤透明度，令肌肤水润透亮。适合各种肤质使用，尤其适合需要修护的肌肤。', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20skincare%20serum%20bottle%20pink%20background&image_size=square', suitableSkin: ['oily', 'dry', 'combination', 'sensitive'], effects: ['repair', 'hydrating', 'brightening'], category: '精华' },
      { id: '2', name: '水润保湿面霜', brand: '兰蔻', price: 890, description: '深层补水保湿，改善干燥肌肤，令肌肤水润透亮。富含多种保湿成分，为肌肤提供持久滋润。', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=moisturizing%20cream%20jar%20elegant%20white&image_size=square', suitableSkin: ['dry', 'combination'], effects: ['hydrating'], category: '护肤' },
      { id: '3', name: '控油清爽乳液', brand: '资生堂', price: 450, description: '调节油脂分泌，保持肌肤清爽，收缩毛孔。质地清爽不油腻，适合油性和混合性肌肤使用。', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=oil%20control%20lotion%20bottle%20green%20fresh&image_size=square', suitableSkin: ['oily', 'combination'], effects: ['acne-control'], category: '护肤' },
      { id: '4', name: '敏感肌专用套装', brand: '雅漾', price: 580, description: '专为敏感肌设计，温和修护，舒缓肌肤不适。不添加香精、色素，成分温和安全。', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sensitive%20skin%20skincare%20set%20gentle%20packaging&image_size=square', suitableSkin: ['sensitive'], effects: ['repair'], category: '护肤' },
      { id: '5', name: '清爽防晒霜', brand: '安热沙', price: 380, description: '高效防晒，清爽不油腻。SPF50+ PA++++，全面防护紫外线伤害。', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sunscreen%20cream%20tube%20orange%20summer&image_size=square', suitableSkin: ['oily', 'dry', 'combination'], effects: ['sun-protection'], category: '防晒' },
      { id: '6', name: '补水面膜', brand: '美即', price: 128, description: '深层补水，焕发光彩。富含玻尿酸精华，为肌肤注入充足水分。', imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=face%20mask%20sheet%20packaging%20blue%20hydrating&image_size=square', suitableSkin: ['dry', 'combination'], effects: ['hydrating'], category: '面膜' }
    ]

    const product = products.find(p => p.id === productId) || products[0]
    this.setData({ product })
  },

  loadPrices: async function (productId) {
    try {
      const prices = await api.products.getById(productId)
      if (prices && prices.productPrices) {
        this.setData({ prices: prices.productPrices })
      } else {
        throw new Error('No prices found')
      }
    } catch (err) {
      console.error('Load prices failed:', err)
      this.setData({
        prices: [
          { platform: '淘宝', price: 1590, productUrl: '淘宝旗舰店', lastUpdated: '2小时前' },
          { platform: '京东', price: 1580, productUrl: '京东自营', lastUpdated: '5小时前' },
          { platform: '唯品会', price: 1499, productUrl: '特卖专区', lastUpdated: '1天前' },
          { platform: '拼多多', price: 1450, productUrl: '百亿补贴', lastUpdated: '3小时前' }
        ]
      })
    }
  },

  checkFavorite: async function (productId) {
    const userId = app.globalData.userInfo?.id || '1'
    
    try {
      const result = await api.favorites.check(userId, productId)
      this.setData({ isFavorite: result.isFavorite })
    } catch (err) {
      const favorites = wx.getStorageSync('favorites') || []
      this.setData({ isFavorite: favorites.includes(productId) })
    }
  },

  onBack: function () {
    wx.navigateBack()
  },

  openImagePreview: function () {
    if (this.data.product && this.data.product.imageUrl) {
      this.setData({ previewVisible: true, previewImages: [this.data.product.imageUrl], previewIndex: 0 })
    }
  },

  closeImagePreview: function () {
    this.setData({ previewVisible: false })
  },

  onPreviewChange: function (e) {
    this.setData({ previewIndex: e.detail.index })
  },

  onImageError: function (e) {
    const product = this.data.product
    if (product) {
      product.imageUrl = this.data.defaultImage
      this.setData({ product })
    }
  },

  toggleFavorite: async function () {
    const productId = this.data.product.id
    const userId = app.globalData.userInfo?.id || '1'
    
    try {
      if (this.data.isFavorite) {
        await api.favorites.remove(userId, productId)
        this.setData({ isFavorite: false })
        wx.showToast({ title: '已取消收藏', icon: 'none' })
      } else {
        await api.favorites.add(userId, productId)
        this.setData({ isFavorite: true })
        wx.showToast({ title: '已收藏', icon: 'success' })
      }
      
      const favorites = wx.getStorageSync('favorites') || []
      if (this.data.isFavorite) {
        favorites.push(productId)
      } else {
        favorites.filter(id => id !== productId)
      }
      wx.setStorageSync('favorites', favorites)
    } catch (err) {
      if (this.data.isFavorite) {
        this.setData({ isFavorite: false })
        wx.showToast({ title: '已取消收藏', icon: 'none' })
      } else {
        this.setData({ isFavorite: true })
        wx.showToast({ title: '已收藏', icon: 'success' })
      }
      
      const favorites = wx.getStorageSync('favorites') || []
      if (this.data.isFavorite) {
        favorites.push(productId)
      } else {
        favorites.filter(id => id !== productId)
      }
      wx.setStorageSync('favorites', favorites)
    }
  },

  shareProduct: function () {
    wx.showToast({ title: '分享功能开发中', icon: 'none' })
  },

  buyProduct: function () {
    wx.showToast({ title: '购买功能开发中', icon: 'none' })
  },

  goToBuy: function () {
    wx.showToast({ title: '跳转购买链接', icon: 'none' })
  },

  getEffectName: function (effect) {
    const effectMap = {
      'repair': '修护',
      'hydrating': '保湿',
      'brightening': '提亮',
      'anti-aging': '抗老',
      'acne-control': '控油',
      'sun-protection': '防晒'
    }
    return effectMap[effect] || effect
  },

  getSkinTypeName: function (skinType) {
    const skinTypeMap = {
      'oily': '油性',
      'dry': '干性',
      'combination': '混合性',
      'sensitive': '敏感性'
    }
    return skinTypeMap[skinType] || skinType
  }
})