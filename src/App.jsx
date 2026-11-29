import { useState,useEffect } from 'react'
import Header from './components/Header'
import './App.css'
import SearchBox from './components/SearchBox'
import Footer from './components/Footer'
import BookCase from './components/BookCase'
import Details from './components/BookDetails'

function App() {
  const [books, setbooks] = useState([]);
  const [currentPage, setPage] = useState('home');
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchValues, setSearchValues] = useState({searchText: '', genre: '', year: '', rating: ''});
  const [sortOrder, setSortOrder] = useState('newest');
   useEffect(() => {
        async function fetchBooks() {
            try{
                const response = await fetch('/api/books');
                const data = await response.json();
                setbooks(data.books);
                console.log(data);
            } catch (err) {
                setErrorMessage('Failed to fetch books. Please try again later.');
            }
        };
        fetchBooks();
    }, []);

  return (

    
    <div className="App">
      <Header />
      <div className="container">
        
        {currentPage === 'home' && (
          <>
            <SearchBox books={books} searchValues={searchValues} setSearchValues={setSearchValues} sortOrder={sortOrder} setSortOrder={setSortOrder} />
            <BookCase books={books} setPage={(page, book) => { setSelectedBook(book); setPage(page); }} searchValues={searchValues} sortOrder={sortOrder} />
          </>
        )}
        {currentPage === 'details' &&  <Details setPage={setPage} selectedBook={selectedBook} />}

         
      </div>  
      <Footer />
    </div>
  )
}


export default App;
