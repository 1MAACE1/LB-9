import React, { useState, useEffect } from 'react';
import './CatCatalog.css';

const CatCatalog = () => {
  const [breeds, setBreeds] = useState([]);
  const [selectedBreed, setSelectedBreed] = useState('');
  const [catImages, setCatImages] = useState([]);
  const [loadingBreeds, setLoadingBreeds] = useState(true);
  const [loadingImages, setLoadingImages] = useState(false);
  const [error, setError] = useState(null);

  // Загрузка списка пород при монтировании компонента
  useEffect(() => {
    const fetchBreeds = async () => {
      try {
        setLoadingBreeds(true);
        setError(null);
        const response = await fetch('https://api.thecatapi.com/v1/breeds');
        
        if (!response.ok) {
          throw new Error('Не удалось загрузить список пород');
        }
        
        const data = await response.json();
        setBreeds(data);
        
        // Выбираем первую породу по умолчанию, если есть
        if (data.length > 0) {
          setSelectedBreed(data[0].id);
        }
      } catch (err) {
        setError('Ошибка загрузки списка пород: ' + err.message);
        console.error(err);
      } finally {
        setLoadingBreeds(false);
      }
    };

    fetchBreeds();
  }, []);

  // Загрузка фотографий котиков выбранной породы
  useEffect(() => {
    const fetchCatImages = async () => {
      if (!selectedBreed) return;

      try {
        setLoadingImages(true);
        setError(null);
        
        const response = await fetch(
          `https://api.thecatapi.com/v1/images/search?limit=10&breed_ids=${selectedBreed}`
        );
        
        if (!response.ok) {
          throw new Error('Не удалось загрузить фотографии');
        }
        
        const data = await response.json();
        setCatImages(data);
      } catch (err) {
        setError('Ошибка загрузки фотографий: ' + err.message);
        console.error(err);
      } finally {
        setLoadingImages(false);
      }
    };

    fetchCatImages();
  }, [selectedBreed]);

  // Получение названия породы по ID
  const getBreedName = (breedId) => {
    const breed = breeds.find(b => b.id === breedId);
    return breed ? breed.name : 'Неизвестная порода';
  };

  // Обработчик выбора породы
  const handleBreedChange = (e) => {
    setSelectedBreed(e.target.value);
  };

  // Функция для повторной загрузки
  const handleRetry = () => {
    setError(null);
    if (selectedBreed) {
      const fetchData = async () => {
        try {
          setLoadingImages(true);
          const response = await fetch(
            `https://api.thecatapi.com/v1/images/search?limit=10&breed_ids=${selectedBreed}`
          );
          const data = await response.json();
          setCatImages(data);
        } catch (err) {
          setError('Ошибка при повторной загрузке: ' + err.message);
        } finally {
          setLoadingImages(false);
        }
      };
      fetchData();
    }
  };

  return (
    <div className="cat-catalog">
      <header className="catalog-header">
        <h1>🐱 Каталог котиков по породам</h1>
        <p>Выберите породу, чтобы увидеть милых котиков</p>
      </header>

      {/* Выбор породы */}
      <div className="breed-selector">
        <label htmlFor="breed-select">Выберите породу:</label>
        {loadingBreeds ? (
          <div className="loading-text">Загрузка списка пород...</div>
        ) : (
          <select
            id="breed-select"
            value={selectedBreed}
            onChange={handleBreedChange}
            disabled={breeds.length === 0}
          >
            {breeds.map((breed) => (
              <option key={breed.id} value={breed.id}>
                {breed.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Отображение ошибок */}
      {error && (
        <div className="error-container">
          <div className="error-message">{error}</div>
          <button onClick={handleRetry} className="retry-button">
            Попробовать снова
          </button>
        </div>
      )}

      {/* Индикатор загрузки фотографий */}
      {loadingImages && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Загружаем фотографии котиков...</p>
        </div>
      )}

      {/* Грид с фотографиями котиков */}
      {!loadingImages && catImages.length > 0 && (
        <>
          <h2 className="section-title">
            {getBreedName(selectedBreed)} ({catImages.length} фото)
          </h2>
          <div className="cat-grid">
            {catImages.map((cat) => (
              <div key={cat.id} className="cat-card">
                <img
                  src={cat.url}
                  alt={`Котик породы ${getBreedName(selectedBreed)}`}
                  className="cat-image"
                  loading="lazy"
                />
                <div className="cat-info">
                  <h3>{getBreedName(selectedBreed)}</h3>
                  <p>ID: {cat.id.substring(0, 8)}...</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Сообщение, если нет фотографий */}
      {!loadingImages && !error && catImages.length === 0 && selectedBreed && (
        <div className="no-images">
          <p>😿 Для этой породы нет доступных фотографий</p>
        </div>
      )}
    </div>
  );
};

export default CatCatalog;