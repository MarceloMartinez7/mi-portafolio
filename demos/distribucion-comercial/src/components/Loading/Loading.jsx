import './Loading.css';

const Loading = ({ type = "spinner", text = "Cargando..." }) => {
  return (
    <div className="loading-overlay">
      <div className="loading-container">
        {type === "spinner" && (
          <div className="spinner">
            <div className="spinner-inner"></div>
          </div>
        )}

        {type === "dots" && (
          <div className="dots-loader">
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
          </div>
        )}

        {type === "skeleton" && (
          <div className="skeleton-loader">
            <div className="skeleton-line" style={{width: '80%'}}></div>
            <div className="skeleton-line" style={{width: '60%'}}></div>
            <div className="skeleton-line" style={{width: '70%'}}></div>
          </div>
        )}

        <p className="loading-text">{text}</p>
      </div>
    </div>
  );
};

export default Loading;