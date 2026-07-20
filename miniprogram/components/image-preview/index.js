Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    images: {
      type: Array,
      value: []
    },
    currentIndex: {
      type: Number,
      value: 0
    }
  },

  data: {
    zoom: 1,
    scrollLeft: 0,
    imageWidth: 0
  },

  observers: {
    'visible': function (visible) {
      if (visible) {
        this.setData({ zoom: 1 })
        wx.getSystemInfo({
          success: (res) => {
            this.setData({ imageWidth: res.windowWidth })
          }
        })
      }
    },
    'currentIndex': function (index) {
      if (this.data.imageWidth > 0) {
        this.setData({
          scrollLeft: index * this.data.imageWidth
        })
      }
    }
  },

  methods: {
    closePreview: function () {
      this.setData({ zoom: 1 })
      this.triggerEvent('close')
    },

    onScroll: function (e) {
      const scrollLeft = e.detail.scrollLeft
      const index = Math.round(scrollLeft / this.data.imageWidth)
      if (index !== this.properties.currentIndex) {
        this.triggerEvent('change', { index })
      }
    },

    toggleZoom: function () {
      if (this.data.zoom === 1) {
        this.zoomIn()
      } else {
        this.resetZoom()
      }
    },

    zoomIn: function () {
      if (this.data.zoom < 3) {
        this.setData({ zoom: this.data.zoom + 0.5 })
      }
    },

    zoomOut: function () {
      if (this.data.zoom > 1) {
        this.setData({ zoom: this.data.zoom - 0.5 })
      }
    },

    resetZoom: function () {
      this.setData({ zoom: 1 })
    },

    prevImage: function () {
      if (this.properties.currentIndex > 0) {
        this.triggerEvent('change', { index: this.properties.currentIndex - 1 })
      }
    },

    nextImage: function () {
      if (this.properties.currentIndex < this.properties.images.length - 1) {
        this.triggerEvent('change', { index: this.properties.currentIndex + 1 })
      }
    },

    saveImage: function () {
      const currentImage = this.properties.images[this.properties.currentIndex]
      if (!currentImage) return

      wx.showLoading({ title: '保存中...' })
      wx.downloadFile({
        url: currentImage,
        success: (res) => {
          if (res.statusCode === 200) {
            wx.saveImageToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                wx.hideLoading()
                wx.showToast({ title: '保存成功', icon: 'success' })
              },
              fail: () => {
                wx.hideLoading()
                wx.showToast({ title: '保存失败', icon: 'none' })
              }
            })
          } else {
            wx.hideLoading()
            wx.showToast({ title: '下载失败', icon: 'none' })
          }
        },
        fail: () => {
          wx.hideLoading()
          wx.showToast({ title: '下载失败', icon: 'none' })
        }
      })
    },

    onImageLoad: function () {
      console.log('Image loaded')
    },

    onImageError: function (e) {
      console.error('Image load error:', e)
      wx.showToast({ title: '图片加载失败', icon: 'none' })
    }
  }
})