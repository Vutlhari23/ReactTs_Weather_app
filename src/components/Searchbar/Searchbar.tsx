import { ContentContainer } from "../ContentContainer/ContentContainer";
import {Button}  from  '../Button/Button'
import { TextInput } from "../TextInput/TextInput";
import styles from '../Searchbar/Searchbar.module.css'

export const Searchbar = ()  => {



  return (
    <ContentContainer className={styles['search_bar']}>
         <TextInput
              type="text"
              placeholder="Enter your location..." 
              className={styles["search-input"]}
             
             />
        <Button  label={<i className="bi bi-search" style={{fontSize:"26px", border:"none"}}></i>} className={styles['search-btn']} />
              
        
    </ContentContainer>
 
  )
}

export default Searchbar
