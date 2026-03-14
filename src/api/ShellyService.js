export const toggleRelay = async (ip, relayId = 0) => {
  try {
    // GEN 1 (most common)
    let res = await fetch(
      `http://${ip}/relay/${relayId}?turn=toggle`,
      { method: "GET", timeout: 3000 }
    );

    if (res.ok) return true;

    // GEN 2 fallback
    res = await fetch(
      `http://${ip}/rpc/Switch.Toggle?id=${relayId}`,
      { method: "GET", timeout: 3000 }
    );

    return res.ok;
  } catch (e) {
    console.log("Shelly API error:", e.message);
    return false;
  }
};
