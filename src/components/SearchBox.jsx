import {useState, useEffect} from 'react';


function SearchBox({ books =[], searchValues, setSearchValues, setSortOrder }) {
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [genres, setGenres] = useState([]);
  const pubYears = [...new Set(books.map(book => book.year).filter(year => year != null))].sort((a, b) => Number(b) - Number(a));
  


  useEffect(() => {
      
    //Fetch genre list from api
     async function fetchGenres() {
        try {
          const response = await fetch('/api/genres');
          const data = await response.json();
          setGenres(data.genres);
        } catch (error) {
          console.error('Error fetching genres:', error);
        }
      }
    fetchGenres();
  }, []);
  function displayFilters() {
    if (filtersVisible) {
      setFiltersVisible(false);
    } else  
    setFiltersVisible(true);
  }
  function clearFilters() {
    setSearchValues({
        searchText: '',
        genre: '',
        year: '',
        rating: ''
    });

    setSortOrder('newest');
}

  return(
    <div className="searchBox">
      <div className="searchBar">
        <input type="text" placeholder="Search for a book..." value={searchValues.searchText}  onChange={(e) =>setSearchValues({...searchValues,searchText: e.target.value})}/>
        <a href="#" className="navStyle" onClick={(e) => {e.preventDefault();displayFilters(e)}}>Filters</a>
      </div>
      {filtersVisible && (
        <div className="filters">
            <a href="#" className="navStyle" onClick={(e) => {e.preventDefault();clearFilters()}}>Clear Filters</a>
            <select value={searchValues.genre}onChange={(e) =>setSearchValues({...searchValues, genre: e.target.value}) }>
              <option value="">Select a genre</option>
                  {genres.map((genre) => ( <option key={genre.genre_id} value={genre.genre_name}> {genre.genre_name} </option>))} 
            </select>
            <div className="ratingSort">
              <p>Sort by Rating:</p>
              <a href="#" className="navStyle" onClick={(e) => {e.preventDefault();setSortOrder('newest')}}>Highest Rating</a>
              <select value={searchValues.rating}onChange={(e) =>setSearchValues({...searchValues, rating: e.target.value}) }>
                <option value="">Rating</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
            <div className="yearSort">
              <p>Sort by year:</p>
              <a href="#" className="navStyle" onClick={(e) => {e.preventDefault();setSortOrder('newest')}}>Newest first</a>
              <a href="#" className="navStyle" onClick={(e) => {e.preventDefault();setSortOrder('oldest')}}>Oldest first</a>
              <select value={searchValues.year}onChange={(e) =>setSearchValues({...searchValues, year: e.target.value}) }>
                <option value="">Select a Year</option>
                    {pubYears.map((year) => ( <option key={year} value={year}> {year} </option>))} 
              </select>
            </div>
          </div>
      )}
    </div>
  )
}
  
export default SearchBox;