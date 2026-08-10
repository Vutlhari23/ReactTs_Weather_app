import { ContentContainer } from "../ContentContainer/ContentContainer";
import {Button}  from  '../Button/Button'
import { TextInput } from "../TextInput/TextInput";
import styles from '../Searchbar/Searchbar.module.css'



type SearchBarProps ={
   searchCity: string;
   onSearchCity: (city: string) => void;
   onSearch: () => void;
}

export const Searchbar = ( {searchCity,onSearchCity,onSearch}:SearchBarProps)  => {



  return (
    <ContentContainer className={styles['search_bar']}>
         <TextInput
              type="text"
              placeholder="Enter your location..." 
              className={styles["search-input"]}
              value={searchCity}    
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              onSearchCity(e.target.value) }
   
                    />
          
          <Button  label={<i className="bi bi-search" style={{fontSize:"23px", fontWeight:"700px"}}></i>} className={styles['search-btn']} onClick={onSearch}/>
              
        
    </ContentContainer>
 
  )
}

export default Searchbar
