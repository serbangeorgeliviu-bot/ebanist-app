module.exports = {
  btnSaw: { demo: "bedroom", go: async (p, h) => { await h.view("nest"); await h.show("#btnSaw"); }, ring: "#btnSaw", clip: async (p, h) => { await h.tap("#btnSaw"); await h.wait(2500); } }
};
