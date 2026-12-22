function AlertBox({ type = "success", message, children }) {
  return (
    <div className={`alert-box alert-${type}`} role="alert">
      <p className="alert-message">{message}</p>
      {children && <div className="alert-children">{children}</div>}
    </div>
  );
}

export default AlertBox;
